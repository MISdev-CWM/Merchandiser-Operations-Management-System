import { assertBrandAccess, assertDivisionAccess } from '../middleware/authorize.js';

export async function checkDivisionAccess(request, response) {
  assertDivisionAccess(request.auth, request.validated.params.division);
  return response.json({ data: { allowed: true, division: request.validated.params.division } });
}

export async function checkBrandAccess(request, response) {
  assertBrandAccess(request.auth, request.validated.params.brandId);
  return response.json({ data: { allowed: true, brandId: request.validated.params.brandId } });
}