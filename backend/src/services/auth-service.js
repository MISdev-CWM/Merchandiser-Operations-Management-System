import { createHmac, timingSafeEqual } from 'node:crypto';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { ROLE_DEFINITIONS, PERMISSION_DEFINITIONS } from '../config/rbac.js';
import { BootstrapLock } from '../models/BootstrapLock.js';
import { Permission } from '../models/Permission.js';
import { RefreshToken } from '../models/RefreshToken.js';
import { Role } from '../models/Role.js';
import { User } from '../models/User.js';
import { UserSession } from '../models/UserSession.js';
import { createAccessToken, createRefreshToken, verifyRefreshToken } from '../security/token-service.js';
import { HttpError } from '../utils/HttpError.js';

const BCRYPT_ROUNDS = 12;
const POPULATE_ROLE = {
  path: 'role',
  select: 'slug name permissions isActive',
  populate: { path: 'permissions', select: 'slug' },
};

async function createTokenPair(user, sessionId) {
  const accessToken = createAccessToken(user._id, sessionId);
  const refresh = createRefreshToken(user._id, sessionId);
  await RefreshToken.create({
    jti: refresh.jti,
    userId: user._id,
    sessionId,
    expiresAt: refresh.expiresAt,
  });
  await UserSession.updateOne({ _id: sessionId }, { $set: { expiresAt: refresh.expiresAt } });

  return {
    accessToken,
    refreshToken: refresh.token,
    tokenType: 'Bearer',
    expiresIn: jwt.decode(accessToken).exp - Math.floor(Date.now() / 1000),
  };
}

export async function login(login, password, request) {
  const normalizedLogin = login.toLowerCase();
  const user = await User.findOne({
    $or: [{ email: normalizedLogin }, { username: normalizedLogin }],
  }).select('+passwordHash').populate(POPULATE_ROLE);

  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    throw new HttpError(401, 'INVALID_CREDENTIALS', 'The username/email or password is incorrect.');
  }
  if (!user.isActive || !user.role?.isActive) {
    throw new HttpError(403, 'ACCOUNT_INACTIVE', 'This account is inactive. Contact your system administrator.');
  }

  const session = await UserSession.create({
    userId: user._id,
    userAgent: request.get('user-agent') ?? '',
    ipAddress: request.ip,
    expiresAt: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
  });

  try {
    const tokens = await createTokenPair(user, session._id);
    return { tokens, user };
  } catch (error) {
    await UserSession.deleteOne({ _id: session._id });
    throw error;
  }
}

export async function refresh(refreshToken) {
  let claims;
  try {
    claims = verifyRefreshToken(refreshToken);
  } catch {
    throw new HttpError(401, 'INVALID_REFRESH_TOKEN', 'The refresh token is invalid or expired.');
  }

  if (claims.typ !== 'refresh' || !claims.jti || !claims.sid) {
    throw new HttpError(401, 'INVALID_REFRESH_TOKEN', 'The refresh token is invalid or expired.');
  }

  const tokenRecord = await RefreshToken.findOneAndUpdate(
    {
      jti: claims.jti,
      userId: claims.sub,
      sessionId: claims.sid,
      revokedAt: null,
      expiresAt: { $gt: new Date() },
    },
    { $set: { revokedAt: new Date() } },
    { new: true, projection: '_id' },
  );
  if (!tokenRecord) {
    throw new HttpError(401, 'REFRESH_TOKEN_REUSED', 'The refresh token is no longer valid. Sign in again.');
  }

  const [user, session] = await Promise.all([
    User.findById(claims.sub).populate(POPULATE_ROLE),
    UserSession.findOne({ _id: claims.sid, userId: claims.sub, isActive: true, expiresAt: { $gt: new Date() } }),
  ]);
  if (!user || !session || !user.isActive || !user.role?.isActive) {
    if (session) {
      await UserSession.updateOne({ _id: session._id }, { $set: { isActive: false, revokedAt: new Date() } });
    }
    throw new HttpError(401, 'SESSION_EXPIRED', 'This session is no longer active. Sign in again.');
  }

  const tokens = await createTokenPair(user, session._id);
  return { tokens, user };
}

export async function logout(sessionId, userId) {
  const now = new Date();
  await Promise.all([
    UserSession.updateOne(
      { _id: sessionId, userId, isActive: true },
      { $set: { isActive: false, revokedAt: now } },
    ),
    RefreshToken.updateMany({ sessionId, userId, revokedAt: null }, { $set: { revokedAt: now } }),
  ]);
}

export async function hashPassword(password) {
  return bcrypt.hash(password, BCRYPT_ROUNDS);
}

export async function comparePassword(password, passwordHash) {
  return bcrypt.compare(password, passwordHash);
}

export async function ensureRoleDefinitions() {
  const permissionIds = new Map();
  for (const definition of PERMISSION_DEFINITIONS) {
    const permission = await Permission.findOneAndUpdate(
      { slug: definition.slug },
      { $setOnInsert: { description: definition.description, isSystem: true } },
      { upsert: true, returnDocument: 'after', runValidators: true },
    );
    permissionIds.set(permission.slug, permission._id);
  }

  for (const definition of ROLE_DEFINITIONS) {
    await Role.findOneAndUpdate(
      { slug: definition.slug },
      {
        $setOnInsert: {
          name: definition.name,
          description: definition.description,
          permissions: definition.permissions.map((slug) => permissionIds.get(slug)),
          isSystem: definition.slug === 'super_admin',
          isActive: true,
        },
      },
      { upsert: true, returnDocument: 'after', runValidators: true },
    );
  }
}

async function ensureSuperAdminRole() {
  let role = await Role.findOne({ slug: 'super_admin' });
  if (role) {
    if (!role.isActive) {
      throw new HttpError(409, 'SUPER_ADMIN_ROLE_INACTIVE', 'The Super Admin role is inactive.');
    }
    return role;
  }

  const permissionIds = new Map();
  for (const definition of PERMISSION_DEFINITIONS) {
    const permission = await Permission.findOneAndUpdate(
      { slug: definition.slug },
      { $set: { description: definition.description }, $setOnInsert: { isSystem: true } },
      { upsert: true, returnDocument: 'after', runValidators: true },
    );
    permissionIds.set(permission.slug, permission._id);
  }

  const definition = ROLE_DEFINITIONS.find((item) => item.slug === 'super_admin');
  try {
    role = await Role.create({
      slug: definition.slug,
      name: definition.name,
      description: definition.description,
      permissions: definition.permissions.map((slug) => permissionIds.get(slug)),
      isSystem: true,
    });
  } catch (error) {
    if (error?.code !== 11000) throw error;
    role = await Role.findOne({ slug: 'super_admin' });
  }

  if (!role?.isActive) {
    throw new HttpError(409, 'SUPER_ADMIN_ROLE_INACTIVE', 'The Super Admin role is unavailable.');
  }
  return role;
}

export async function createInitialSuperAdmin(data, providedProof) {
  const supplied = String(providedProof || '').trim();
  const derivedProof = createHmac('sha256', env.accessSecret)
    .update('ipc-sales:initial-super-admin:v1')
    .digest('hex');

  const suppliedBuffer = Buffer.from(supplied);
  const secretBuffer = Buffer.from(env.accessSecret);
  const derivedBuffer = Buffer.from(derivedProof);

  const matchesSecret = suppliedBuffer.length === secretBuffer.length
    && timingSafeEqual(suppliedBuffer, secretBuffer);
  const matchesDerived = suppliedBuffer.length === derivedBuffer.length
    && timingSafeEqual(suppliedBuffer, derivedBuffer);

  if (!matchesSecret && !matchesDerived) {
    throw new HttpError(
      401,
      'INVALID_INITIALIZATION_PROOF',
      'Set x-initialization-proof to the JWT_ACCESS_SECRET from the backend .env file, or its documented HMAC proof.',
    );
  }

  try {
    await BootstrapLock.create({ key: 'initial-super-admin' });
  } catch (error) {
    if (error?.code === 11000) {
      throw new HttpError(409, 'INITIAL_SUPER_ADMIN_EXISTS', 'Initial Super Admin has already been created.');
    }
    throw error;
  }

  let userCreated = false;
  try {
    const role = await ensureSuperAdminRole();

    if (await User.exists({ role: role._id })) {
      await BootstrapLock.updateOne(
        { key: 'initial-super-admin' },
        { completedAt: new Date() },
      );
      throw new HttpError(409, 'SUPER_ADMIN_EXISTS', 'A Super Admin already exists.');
    }

    const user = await User.create({
      fullName: data.fullName,
      username: data.employeeId,
      email: data.email,
      mobileNumber: data.mobileNumber,
      passwordHash: await hashPassword(data.password),
      role: role._id,
      assignedDivisions: [],
      assignedBrandIds: [],
      assignedRoute: null,
      isActive: true,
      isInitialSuperAdmin: true,
    });

    userCreated = true;
    await BootstrapLock.updateOne(
      { key: 'initial-super-admin' },
      { completedAt: new Date() },
    );

    await user.populate(POPULATE_ROLE);
    return user;
  } catch (error) {
    if (!userCreated) {
      await BootstrapLock.deleteOne({
        key: 'initial-super-admin',
        completedAt: null,
      });
    }
    throw error;
  }
}