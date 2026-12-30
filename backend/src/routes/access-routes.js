import { Router } from 'express';
import { checkBrandAccess, checkDivisionAccess } from '../controllers/access-controller.js';
import { authenticate } from '../middleware/authenticate.js';
import { requirePermission } from '../middleware/authorize.js';
import { validate } from '../middleware/validate.js';
import { brandAccessSchema, divisionAccessSchema } from '../security/validators.js';
import { asyncHandler } from '../utils/async-handler.js';

const router = Router();
router.use(authenticate, requirePermission('access:check'));
router.get('/divisions/:division', validate(divisionAccessSchema), asyncHandler(checkDivisionAccess));
router.get('/brands/:brandId', validate(brandAccessSchema), asyncHandler(checkBrandAccess));

export default router;