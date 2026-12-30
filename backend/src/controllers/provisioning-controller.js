import { Permission } from '../models/Permission.js';
import { Role } from '../models/Role.js';
import { User } from '../models/User.js';
import { UserSession } from '../models/UserSession.js';
import { RefreshToken } from '../models/RefreshToken.js';
import { hashPassword } from '../services/auth-service.js';
import { validateRoleAssignments } from '../security/access-policy.js';
import { HttpError } from '../utils/HttpError.js';
import { toSafeUser } from '../utils/safe-user.js';

const USER_ROLE_POPULATE = {
  path: 'role',
  select: 'slug name permissions',
  populate: { path: 'permissions', select: 'slug' },
};

function requireManagedRole(role) {
  if (!role || !role.isActive) throw new HttpError(400, 'INVALID_ROLE', 'The requested role is unavailable.');
  if (role.slug === 'super_admin') {
    throw new HttpError(400, 'INITIAL_SUPER_ADMIN_ONLY', 'Super Admin accounts can only be created through the one-time bootstrap endpoint.');
  }
  return role;
}

function validateAccountScope(role, divisions, brandIds, assignedRoute) {
  const assignmentError = validateRoleAssignments(role.slug, divisions);
  if (assignmentError) throw new HttpError(400, 'INVALID_ASSIGNMENT', assignmentError);
  if (role.slug === 'brand_manager' && brandIds.length === 0) {
    throw new HttpError(400, 'INVALID_ASSIGNMENT', 'Brand Managers must have at least one assigned brand.');
  }
  if (role.slug !== 'brand_manager' && brandIds.length > 0) {
    throw new HttpError(400, 'INVALID_ASSIGNMENT', 'Brand IDs can only be assigned to Brand Managers.');
  }
  if (role.slug !== 'merchandiser' && assignedRoute) {
    throw new HttpError(400, 'INVALID_ASSIGNMENT', 'Routes can only be assigned to Merchandisers.');
  }
}

export async function listUsers(request, response) {
  const { page, limit, role: roleSlug, division } = request.validated.query;
  const filter = {};
  if (roleSlug) {
    const role = await Role.findOne({ slug: roleSlug }).select('_id');
    if (!role) throw new HttpError(400, 'INVALID_ROLE', 'The requested role does not exist.');
    filter.role = role._id;
  }
  if (division) filter.assignedDivisions = division;

  const [users, total] = await Promise.all([
    User.find(filter).populate(USER_ROLE_POPULATE).sort({ createdAt: -1 })
      .skip((page - 1) * limit).limit(limit),
    User.countDocuments(filter),
  ]);
  return response.json({
    data: users.map(toSafeUser),
    pagination: { page, limit, total, pages: Math.ceil(total / limit) },
  });
}

export async function getUser(request, response) {
  const user = await User.findById(request.validated.params.userId).populate(USER_ROLE_POPULATE);
  if (!user) throw new HttpError(404, 'USER_NOT_FOUND', 'No user with that id was found.');
  return response.json({ data: toSafeUser(user) });
}

export async function createUser(request, response) {
  const input = request.validated.body;
  const role = requireManagedRole(await Role.findOne({ slug: input.role }));
  validateAccountScope(role, input.assignedDivisions, input.assignedBrandIds, input.assignedRoute);

  const user = await User.create({
    fullName: input.fullName,
    username: input.username,
    email: input.email,
    mobileNumber: input.mobileNumber,
    passwordHash: await hashPassword(input.password),
    role: role._id,
    assignedDivisions: input.assignedDivisions,
    assignedBrandIds: input.assignedBrandIds,
    assignedRoute: input.assignedRoute ?? null,
  });
  await user.populate(USER_ROLE_POPULATE);
  return response.status(201).json({ data: toSafeUser(user) });
}

export async function updateUser(request, response) {
  const { userId } = request.validated.params;
  const input = request.validated.body;
  const user = await User.findById(userId).populate('role');
  if (!user) throw new HttpError(404, 'USER_NOT_FOUND', 'No user with that id was found.');
  if (user.isInitialSuperAdmin && (input.role || input.isActive === false)) {
    throw new HttpError(403, 'INITIAL_SUPER_ADMIN_PROTECTED', 'The initial Super Admin role and active status cannot be changed here.');
  }

  let role = user.role;
  if (input.role) role = requireManagedRole(await Role.findOne({ slug: input.role }));
  const divisions = input.assignedDivisions ?? user.assignedDivisions;
  const brandIds = input.assignedBrandIds ?? user.assignedBrandIds.map(String);
  const assignedRoute = input.assignedRoute === undefined ? user.assignedRoute : input.assignedRoute;
  validateAccountScope(role, divisions, brandIds, assignedRoute);

  const update = { ...input, role: role._id, assignedDivisions: divisions, assignedBrandIds: brandIds, assignedRoute };
  delete update.password;
  const updatedUser = await User.findByIdAndUpdate(userId, { $set: update }, { new: true, runValidators: true })
    .populate(USER_ROLE_POPULATE);

  if (input.isActive === false || input.role) {
    await revokeUserSessions(userId);
  }
  return response.json({ data: toSafeUser(updatedUser) });
}

async function revokeUserSessions(userId) {
  const now = new Date();
  await Promise.all([
    UserSession.updateMany({ userId, isActive: true }, { $set: { isActive: false, revokedAt: now } }),
    RefreshToken.updateMany({ userId, revokedAt: null }, { $set: { revokedAt: now } }),
  ]);
}

export async function resetUserPassword(request, response) {
  const user = await User.findById(request.validated.params.userId);
  if (!user) throw new HttpError(404, 'USER_NOT_FOUND', 'No user with that id was found.');
  user.passwordHash = await hashPassword(request.validated.body.password);
  await user.save();
  await revokeUserSessions(user._id);
  return response.status(204).send();
}

export async function listRoles(request, response) {
  const roles = await Role.find().populate('permissions', 'slug description').sort({ name: 1 }).lean();
  return response.json({ data: roles.map((role) => ({
    id: String(role._id),
    slug: role.slug,
    name: role.name,
    description: role.description,
    permissions: role.permissions.map((permission) => ({ id: String(permission._id), slug: permission.slug, description: permission.description })),
    isSystem: role.isSystem,
    isActive: role.isActive,
  })) });
}

export async function createRole(request, response) {
  const { slug, name, description } = request.validated.body;
  if (slug === 'super_admin') {
    throw new HttpError(403, 'SYSTEM_ROLE_PROTECTED', 'The Super Admin role cannot be created through this endpoint.');
  }
  if (await Role.exists({ slug })) {
    throw new HttpError(409, 'ROLE_EXISTS', 'A role with that slug already exists.');
  }
  const role = await Role.create({ slug, name, description, permissions: [], isSystem: false, isActive: true });
  return response.status(201).json({ data: {
    id: String(role._id),
    slug: role.slug,
    name: role.name,
    description: role.description,
    permissions: [],
    isSystem: role.isSystem,
    isActive: role.isActive,
  } });
}

export async function updateRole(request, response) {
  const { roleSlug } = request.validated.params;
  const role = await Role.findOne({ slug: roleSlug });
  if (!role) throw new HttpError(404, 'ROLE_NOT_FOUND', 'No role with that slug was found.');
  if (role.slug === 'super_admin' || role.isSystem) {
    throw new HttpError(403, 'SYSTEM_ROLE_PROTECTED', 'System roles cannot be changed through the API.');
  }
  Object.assign(role, request.validated.body);
  await role.save();
  await role.populate('permissions', 'slug description');
  return response.json({ data: {
    id: String(role._id), slug: role.slug, name: role.name, description: role.description,
    permissions: role.permissions, isSystem: role.isSystem, isActive: role.isActive,
  } });
}

export async function deleteRole(request, response) {
  const { roleSlug } = request.validated.params;
  const role = await Role.findOne({ slug: roleSlug });
  if (!role) throw new HttpError(404, 'ROLE_NOT_FOUND', 'No role with that slug was found.');
  if (role.slug === 'super_admin' || role.isSystem) {
    throw new HttpError(403, 'SYSTEM_ROLE_PROTECTED', 'System roles cannot be deleted.');
  }
  if (await User.exists({ role: role._id })) {
    throw new HttpError(409, 'ROLE_IN_USE', 'This role cannot be deleted while users are assigned to it.');
  }
  await role.deleteOne();
  return response.status(204).send();
}

export async function updateRolePermissions(request, response) {
  const { roleSlug } = request.validated.params;
  if (roleSlug === 'super_admin') {
    throw new HttpError(403, 'SYSTEM_ROLE_PROTECTED', 'The Super Admin permission set cannot be changed through the API.');
  }
  const role = await Role.findOne({ slug: roleSlug });
  if (!role) throw new HttpError(404, 'ROLE_NOT_FOUND', 'No role with that slug was found.');
  if (role.isSystem) {
    throw new HttpError(403, 'SYSTEM_ROLE_PROTECTED', 'System role permissions cannot be changed through the API.');
  }
  const permissionIds = request.validated.body.permissionIds;
  const count = await Permission.countDocuments({ _id: { $in: permissionIds } });
  if (count !== new Set(permissionIds).size) {
    throw new HttpError(400, 'INVALID_PERMISSION', 'One or more permission IDs are invalid or duplicated.');
  }
  role.permissions = permissionIds;
  await role.save();
  await role.populate('permissions', 'slug description');
  return response.json({ data: { slug: role.slug, permissions: role.permissions } });
}

export async function listPermissions(request, response) {
  const permissions = await Permission.find().sort({ slug: 1 }).lean();
  return response.json({ data: permissions.map((permission) => ({
    id: String(permission._id),
    slug: permission.slug,
    description: permission.description,
    isSystem: permission.isSystem,
  })) });
}

export async function createPermission(request, response) {
  const permission = await Permission.create({ ...request.validated.body, isSystem: false });
  return response.status(201).json({ data: {
    id: String(permission._id),
    slug: permission.slug,
    description: permission.description,
    isSystem: permission.isSystem,
  } });
}