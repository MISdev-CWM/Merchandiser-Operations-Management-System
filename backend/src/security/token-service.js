import { randomUUID } from 'node:crypto';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';

const JWT_OPTIONS = {
  algorithm: 'HS256',
  issuer: 'merchandiser-operations-api',
  audience: 'merchandiser-operations-clients',
};

export function createAccessToken(userId, sessionId) {
  return jwt.sign(
    { sub: String(userId), sid: String(sessionId), typ: 'access' },
    env.accessSecret,
    { ...JWT_OPTIONS, expiresIn: env.accessTokenTtl, jwtid: randomUUID() },
  );
}

export function createRefreshToken(userId, sessionId) {
  const jti = randomUUID();
  const token = jwt.sign(
    { sub: String(userId), sid: String(sessionId), typ: 'refresh' },
    env.refreshSecret,
    { ...JWT_OPTIONS, expiresIn: env.refreshTokenTtl, jwtid: jti },
  );
  const { exp } = jwt.decode(token);
  return { token, jti, expiresAt: new Date(exp * 1000) };
}

export function verifyAccessToken(token) {
  return jwt.verify(token, env.accessSecret, { ...JWT_OPTIONS, algorithms: ['HS256'] });
}

export function verifyRefreshToken(token) {
  return jwt.verify(token, env.refreshSecret, { ...JWT_OPTIONS, algorithms: ['HS256'] });
}