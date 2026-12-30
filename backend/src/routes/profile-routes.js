import { Router } from 'express';
import { changePassword, getProfile, updateProfile } from '../controllers/profile-controller.js';
import { listSessions, revokeSession } from '../controllers/session-controller.js';
import { authenticate } from '../middleware/authenticate.js';
import { requirePermission } from '../middleware/authorize.js';
import { validate } from '../middleware/validate.js';
import { passwordChangeSchema, profileUpdateSchema, sessionIdSchema } from '../security/validators.js';
import { asyncHandler } from '../utils/async-handler.js';

const router = Router();
router.use(authenticate);
router.get('/', requirePermission('profile:read'), asyncHandler(getProfile));
router.patch('/', requirePermission('profile:update'), validate(profileUpdateSchema), asyncHandler(updateProfile));
router.post('/password', requirePermission('profile:password'), validate(passwordChangeSchema), asyncHandler(changePassword));
router.get('/sessions', requirePermission('sessions:read'), asyncHandler(listSessions));
router.delete('/sessions/:sessionId', requirePermission('sessions:revoke'), validate(sessionIdSchema), asyncHandler(revokeSession));

export default router;