import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { initialSuperAdmin, login, logout, refresh } from '../controllers/auth-controller.js';
import { authenticate } from '../middleware/authenticate.js';
import { validate } from '../middleware/validate.js';
import { initialSuperAdminSchema, loginSchema, refreshSchema } from '../security/validators.js';
import { asyncHandler } from '../utils/async-handler.js';

const router = Router();
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { error: { code: 'LOGIN_RATE_LIMITED', message: 'Too many authentication attempts. Try again later.' } },
});

router.post('/initial-superadmin', loginLimiter, validate(initialSuperAdminSchema), asyncHandler(initialSuperAdmin));
router.post('/login', loginLimiter, validate(loginSchema), asyncHandler(login));
router.post('/refresh', loginLimiter, validate(refreshSchema), asyncHandler(refresh));
router.post('/logout', authenticate, asyncHandler(logout));

export default router;