import { RefreshToken } from '../models/RefreshToken.js';
import { UserSession } from '../models/UserSession.js';
import { HttpError } from '../utils/HttpError.js';

export async function listSessions(request, response) {
  const sessions = await UserSession.find({ userId: request.auth.userId })
    .select('userAgent ipAddress lastSeenAt expiresAt isActive revokedAt createdAt')
    .sort({ createdAt: -1 })
    .lean();
  return response.json({
    data: sessions.map((session) => ({
      id: String(session._id),
      userAgent: session.userAgent,
      ipAddress: session.ipAddress,
      lastSeenAt: session.lastSeenAt,
      expiresAt: session.expiresAt,
      isActive: session.isActive,
      isCurrent: String(session._id) === String(request.auth.sessionId),
      createdAt: session.createdAt,
    })),
  });
}

export async function revokeSession(request, response) {
  const sessionId = request.validated.params.sessionId;
  const session = await UserSession.findOneAndUpdate(
    { _id: sessionId, userId: request.auth.userId, isActive: true },
    { $set: { isActive: false, revokedAt: new Date() } },
  );
  if (!session) throw new HttpError(404, 'SESSION_NOT_FOUND', 'No active session with that id was found.');

  await RefreshToken.updateMany(
    { sessionId, userId: request.auth.userId, revokedAt: null },
    { $set: { revokedAt: new Date() } },
  );
  return response.status(204).send();
}