import { hasBrandAccess, hasDivisionAccess } from '../security/access-policy.js';
import { HttpError } from '../utils/HttpError.js';

export function requirePermission(permission) {
  return function authorizePermission(request, response, next) {
    if (!request.auth?.permissions.has(permission)) {
      return next(new HttpError(403, 'FORBIDDEN', 'You do not have permission to perform this action.'));
    }
    return next();
  };
}

export function assertDivisionAccess(auth, division) {
  if (!hasDivisionAccess(auth.role, auth.divisions, division)) {
    throw new HttpError(403, 'DIVISION_ACCESS_DENIED', 'You do not have access to this division.');
  }
}

export function requireDivisionParam(param = 'division') {
  return function authorizeDivision(request, response, next) {
    try {
      assertDivisionAccess(request.auth, request.params[param]);
      return next();
    } catch (error) {
      return next(error);
    }
  };
}

export function assertBrandAccess(auth, brandId) {
  if (!hasBrandAccess(auth.role, auth.brandIds, brandId)) {
    throw new HttpError(403, 'BRAND_ACCESS_DENIED', 'You do not have access to this brand.');
  }
}

export function requireBrandParam(param = 'brandId') {
  return function authorizeBrand(request, response, next) {
    try {
      assertBrandAccess(request.auth, request.params[param]);
      return next();
    } catch (error) {
      return next(error);
    }
  };
}

export function requireSuperAdmin(request, response, next) {
  if (request.auth?.role !== 'super_admin') {
    return next(new HttpError(403, 'FORBIDDEN', 'Only a Super Admin may access system provisioning.'));
  }
  return next();
}