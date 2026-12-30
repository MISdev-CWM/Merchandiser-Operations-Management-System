import {
  createInitialSuperAdmin,
  login as loginUser,
  logout as logoutSession,
  refresh as refreshTokens,
} from '../services/auth-service.js';
import { toSafeUser } from '../utils/safe-user.js';

export async function login(request, response) {
  const body = request.validated.body;
  const result = await loginUser(
    body.login ?? body.identifier ?? body.employeeId ?? body.email,
    request.validated.body.password,
    request,
  );

  return response.status(200).json({
    data: {
      ...result.tokens,
      user: toSafeUser(result.user),
      role: result.user.role.slug,
      permissions: result.user.role.permissions.map((permission) => permission.slug),
      assignedDivisions: result.user.assignedDivisions,
    },
  });
}

export async function refresh(request, response) {
  const result = await refreshTokens(request.validated.body.refreshToken);
  return response.status(200).json({
    data: {
      ...result.tokens,
      user: toSafeUser(result.user),
      role: result.user.role.slug,
      permissions: result.user.role.permissions.map((permission) => permission.slug),
      assignedDivisions: result.user.assignedDivisions,
    },
  });
}

export async function logout(request, response) {
  await logoutSession(request.auth.sessionId, request.auth.userId);
  return response.status(204).send();
}

export async function initialSuperAdmin(request, response) {
  const user = await createInitialSuperAdmin(
    request.validated.body,
    request.get('x-initialization-proof'),
  );
  return response.status(201).json({ user: toSafeUser(user) });
}