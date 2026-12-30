import { User } from '../models/User.js';
import { UserSession } from '../models/UserSession.js';
import { RefreshToken } from '../models/RefreshToken.js';
import { comparePassword, hashPassword } from '../services/auth-service.js';
import { HttpError } from '../utils/HttpError.js';
import { toSafeUser } from '../utils/safe-user.js';

export async function getProfile(request, response) {
  return response.json({ data: toSafeUser(request.auth.user) });
}

export async function updateProfile(request, response) {
  const user = await User.findByIdAndUpdate(
    request.auth.userId,
    { $set: request.validated.body },
    { new: true, runValidators: true },
  ).populate({ path: 'role', select: 'slug name permissions', populate: { path: 'permissions', select: 'slug' } });

  return response.json({ data: toSafeUser(user) });
}

export async function changePassword(request, response) {
  const user = await User.findById(request.auth.userId).select('+passwordHash');
  const { currentPassword, newPassword } = request.validated.body;
  if (!(await comparePassword(currentPassword, user.passwordHash))) {
    throw new HttpError(400, 'CURRENT_PASSWORD_INCORRECT', 'The current password is incorrect.');
  }
  if (await comparePassword(newPassword, user.passwordHash)) {
    throw new HttpError(400, 'PASSWORD_UNCHANGED', 'The new password must be different from the current password.');
  }

  user.passwordHash = await hashPassword(newPassword);
  await user.save();
  const now = new Date();
  await Promise.all([
    UserSession.updateMany({ userId: user._id, isActive: true }, { $set: { isActive: false, revokedAt: now } }),
    RefreshToken.updateMany({ userId: user._id, revokedAt: null }, { $set: { revokedAt: now } }),
  ]);

  return response.json({ data: { message: 'Password changed. Sign in again on all devices.' } });
}