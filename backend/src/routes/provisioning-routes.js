import { Router } from 'express';
import { createBrand, listBrands, updateBrand } from '../controllers/brand-controller.js';
import {
  createPermission,
  createRole,
  createUser,
  deleteRole,
  getUser,
  listPermissions,
  listRoles,
  listUsers,
  resetUserPassword,
  updateRole,
  updateRolePermissions,
  updateUser,
} from '../controllers/provisioning-controller.js';
import { authenticate } from '../middleware/authenticate.js';
import { requireSuperAdmin } from '../middleware/authorize.js';
import { validate } from '../middleware/validate.js';
import {
  createPermissionSchema,
  createBrandSchema,
  createRoleSchema,
  createUserSchema,
  listUsersSchema,
  passwordResetSchema,
  roleParamsSchema,
  rolePermissionsSchema,
  updateRoleSchema,
  updateBrandSchema,
  updateUserSchema,
  userIdSchema,
} from '../security/validators.js';
import { asyncHandler } from '../utils/async-handler.js';

const router = Router();
router.use(authenticate, requireSuperAdmin);

router.get('/users', validate(listUsersSchema), asyncHandler(listUsers));
router.post('/users', validate(createUserSchema), asyncHandler(createUser));
router.get('/users/:userId', validate(userIdSchema), asyncHandler(getUser));
router.patch('/users/:userId', validate(updateUserSchema), asyncHandler(updateUser));
router.post('/users/:userId/password-reset', validate(passwordResetSchema), asyncHandler(resetUserPassword));
router.get('/roles', asyncHandler(listRoles));
router.post('/roles', validate(createRoleSchema), asyncHandler(createRole));
router.patch('/roles/:roleSlug', validate(updateRoleSchema), asyncHandler(updateRole));
router.delete('/roles/:roleSlug', validate(roleParamsSchema), asyncHandler(deleteRole));
router.put('/roles/:roleSlug/permissions', validate(rolePermissionsSchema), asyncHandler(updateRolePermissions));
router.get('/permissions', asyncHandler(listPermissions));
router.post('/permissions', validate(createPermissionSchema), asyncHandler(createPermission));
router.get('/brands', asyncHandler(listBrands));
router.post('/brands', validate(createBrandSchema), asyncHandler(createBrand));
router.patch('/brands/:brandId', validate(updateBrandSchema), asyncHandler(updateBrand));

export default router;