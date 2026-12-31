import { Router } from 'express';
import { createCustomer, deleteCustomer, updateCustomer } from '../controllers/customer-controller.js';
import { authenticate } from '../middleware/authenticate.js';
import { requirePermission } from '../middleware/authorize.js';
import { validate } from '../middleware/validate.js';
import { createCustomerSchema, customerIdSchema, updateCustomerSchema } from '../security/validators.js';
import { asyncHandler } from '../utils/async-handler.js';

const router = Router();
router.use(authenticate);
router.post('/', requirePermission('merchandising:manage'), validate(createCustomerSchema), asyncHandler(createCustomer));
router.patch('/:customerId', requirePermission('shops:manage'), validate(updateCustomerSchema), asyncHandler(updateCustomer));
router.delete('/:customerId', requirePermission('shops:manage'), validate(customerIdSchema), asyncHandler(deleteCustomer));

export default router;
