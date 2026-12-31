import { z } from 'zod';
import { DIVISIONS } from './access-policy.js';

const password = z.string().min(12).max(128);
const divisionList = z.array(z.enum(DIVISIONS)).max(DIVISIONS.length);
const objectId = z.string().regex(/^[a-f\d]{24}$/i, 'Must be a valid MongoDB id.');

export const loginSchema = z.object({
  body: z.object({
    login: z.string().trim().min(1).max(254).optional(),
    identifier: z.string().trim().min(1).max(254).optional(),
    employeeId: z.string().trim().min(1).max(60).optional(),
    email: z.string().trim().email().max(254).optional(),
    password: z.string().min(1).max(128),
  }).strict().refine(
    (value) => value.login || value.identifier || value.employeeId || value.email,
    'One login identifier is required.',
  ),
});

export const initialSuperAdminSchema = z.object({
  body: z.object({
    fullName: z.string().trim().min(2).max(100),
    employeeId: z.string().trim().min(2).max(60).regex(/^[a-zA-Z0-9._-]+$/),
    email: z.string().trim().email().max(254),
    mobileNumber: z.string().trim().min(4).max(30),
    password,
  }).strict(),
});

export const refreshSchema = z.object({
  body: z.object({ refreshToken: z.string().min(1).max(4096) }).strict(),
});

export const profileUpdateSchema = z.object({
  body: z.object({
    fullName: z.string().trim().min(1).max(120).optional(),
    mobileNumber: z.string().trim().max(30).optional(),
  }).strict().refine((value) => Object.keys(value).length > 0, 'At least one permitted field is required.'),
});

export const passwordChangeSchema = z.object({
  body: z.object({
    currentPassword: z.string().min(1).max(128),
    newPassword: password,
  }).strict(),
});

export const createUserSchema = z.object({
  body: z.object({
    fullName: z.string().trim().min(1).max(120),
    username: z.string().trim().min(3).max(60).regex(/^[a-zA-Z0-9._-]+$/),
    email: z.string().trim().email().max(254),
    mobileNumber: z.string().trim().max(30).default(''),
    password,
    role: z.string().trim().min(1).max(60),
    assignedDivisions: divisionList.default([]),
    assignedBrandIds: z.array(objectId).max(100).default([]),
    assignedRoute: objectId.nullable().optional(),
  }).strict(),
});

export const updateUserSchema = z.object({
  params: z.object({ userId: objectId }),
  body: z.object({
    fullName: z.string().trim().min(1).max(120).optional(),
    username: z.string().trim().min(3).max(60).regex(/^[a-zA-Z0-9._-]+$/).optional(),
    email: z.string().trim().email().max(254).optional(),
    mobileNumber: z.string().trim().max(30).optional(),
    role: z.string().trim().min(1).max(60).optional(),
    assignedDivisions: divisionList.optional(),
    assignedBrandIds: z.array(objectId).max(100).optional(),
    assignedRoute: objectId.nullable().optional(),
    isActive: z.boolean().optional(),
  }).strict().refine((value) => Object.keys(value).length > 0, 'At least one field is required.'),
});

export const passwordResetSchema = z.object({
  params: z.object({ userId: objectId }),
  body: z.object({ password }).strict(),
});

export const userIdSchema = z.object({ params: z.object({ userId: objectId }) });

export const listUsersSchema = z.object({
  query: z.object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(25),
    role: z.string().trim().min(1).max(60).optional(),
    division: z.enum(DIVISIONS).optional(),
  }).strict(),
});

export const roleParamsSchema = z.object({
  params: z.object({ roleSlug: z.string().trim().min(1).max(60) }),
});

export const rolePermissionsSchema = z.object({
  params: z.object({ roleSlug: z.string().trim().min(1).max(60) }),
  body: z.object({ permissionIds: z.array(objectId).max(200) }).strict(),
});

export const createRoleSchema = z.object({
  body: z.object({
    slug: z.string().trim().toLowerCase().regex(/^[a-z][a-z0-9_-]{1,59}$/),
    name: z.string().trim().min(2).max(100),
    description: z.string().trim().max(240).default(''),
  }).strict(),
});

export const updateRoleSchema = z.object({
  params: z.object({ roleSlug: z.string().trim().min(1).max(60) }),
  body: z.object({
    name: z.string().trim().min(2).max(100).optional(),
    description: z.string().trim().max(240).optional(),
    isActive: z.boolean().optional(),
  }).strict().refine((value) => Object.keys(value).length > 0, 'At least one field is required.'),
});

export const createPermissionSchema = z.object({
  body: z.object({
    slug: z.string().trim().toLowerCase().regex(/^[a-z][a-z0-9:_-]{1,99}$/),
    description: z.string().trim().min(1).max(240),
  }).strict(),
});

export const createBrandSchema = z.object({
  body: z.object({
    name: z.string().trim().min(2).max(120),
    code: z.string().trim().toUpperCase().regex(/^[A-Z0-9][A-Z0-9_-]{1,39}$/),
    description: z.string().trim().max(240).default(''),
  }).strict(),
});

export const updateBrandSchema = z.object({
  params: z.object({ brandId: objectId }),
  body: z.object({
    name: z.string().trim().min(2).max(120).optional(),
    code: z.string().trim().toUpperCase().regex(/^[A-Z0-9][A-Z0-9_-]{1,39}$/).optional(),
    description: z.string().trim().max(240).optional(),
    isActive: z.boolean().optional(),
  }).strict().refine((value) => Object.keys(value).length > 0, 'At least one field is required.'),
});

const contactNumber = z.string().trim().max(30).regex(/^\+?(?:[\s()-]*\d){7,15}[\s()-]*$/, 'Must be a valid phone number.');
const optionalContactNumber = z.union([z.string().trim().length(0), contactNumber]);
const referenceCode = z.string().trim().min(1).max(60);

export const createCustomerSchema = z.object({
  body: z.object({
    name: z.string().trim().min(1).max(200),
    address: z.string().trim().min(1).max(500),
    phoneNumber: optionalContactNumber.default(''),
    mobileNumber: contactNumber,
    routeId: referenceCode,
    categoryId: referenceCode,
    classId: referenceCode,
    latitude: z.number().min(-90).max(90).default(0),
    longitude: z.number().min(-180).max(180).default(0),
  }).strict(),
});

// No defaults here: a field left out of an edit must keep its saved value.
export const updateCustomerSchema = z.object({
  params: z.object({ customerId: z.string().trim().min(1).max(60) }),
  body: z.object({
    name: z.string().trim().min(1).max(200).optional(),
    address: z.string().trim().min(1).max(500).optional(),
    phoneNumber: optionalContactNumber.optional(),
    mobileNumber: contactNumber.optional(),
    routeId: referenceCode.optional(),
    categoryId: referenceCode.optional(),
    classId: referenceCode.optional(),
    latitude: z.number().min(-90).max(90).optional(),
    longitude: z.number().min(-180).max(180).optional(),
  }).strict().refine((value) => Object.keys(value).length > 0, 'At least one field is required.'),
});

export const customerIdSchema = z.object({
  params: z.object({ customerId: z.string().trim().min(1).max(60) }),
});

export const sessionIdSchema = z.object({ params: z.object({ sessionId: objectId }) });

export const divisionAccessSchema = z.object({
  params: z.object({ division: z.enum(DIVISIONS) }),
});

export const brandAccessSchema = z.object({
  params: z.object({ brandId: objectId }),
});