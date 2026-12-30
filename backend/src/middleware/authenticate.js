import { User } from '../models/User.js';
import { UserSession } from '../models/UserSession.js';
import { HttpError } from '../utils/HttpError.js';
import { verifyAccessToken } from '../security/token-service.js';

export async function authenticate(request, response, next) {
  try {
    const [scheme, token] = (request.get('authorization') ?? '').split(' ');
    if (scheme !== 'Bearer' || !token) {
      throw new HttpError(401, 'AUTHENTICATION_REQUIRED', 'A bearer access token is required.');
    }

    let claims;
    try {
      claims = verifyAccessToken(token);
    } catch {
      throw new HttpError(401, 'INVALID_ACCESS_TOKEN', 'The access token is invalid or expired.');
    }

    if (claims.typ !== 'access' || !claims.sid) {
      throw new HttpError(401, 'INVALID_ACCESS_TOKEN', 'The access token is invalid or expired.');
    }

    const user = await User.findById(claims.sub).populate({
      path: 'role',
      select: 'slug name permissions isActive',
      populate: { path: 'permissions', select: 'slug' },
    });

    if (!user || !user.isActive || !user.role?.isActive) {
      throw new HttpError(401, 'ACCOUNT_UNAVAILABLE', 'This account is unavailable.');
    }

    const session = await UserSession.findOneAndUpdate(
      { _id: claims.sid, userId: user._id, isActive: true, expiresAt: { $gt: new Date() } },
      { $set: { lastSeenAt: new Date() } },
      { new: true, projection: '_id' },
    );
    if (!session) {
      throw new HttpError(401, 'SESSION_EXPIRED', 'This session is no longer active.');
    }

    request.auth = {
      user,
      userId: user._id,
      sessionId: session._id,
      role: user.role.slug,
      divisions: user.assignedDivisions,
      brandIds: user.assignedBrandIds,
      permissions: new Set(user.role.permissions.map((permission) => permission.slug)),
    };
    return next();
  } catch (error) {
    return next(error);
  }
}