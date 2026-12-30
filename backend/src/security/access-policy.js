export const DIVISIONS = Object.freeze(['GT', 'MT', 'PHC']);

export function hasDivisionAccess(role, assignedDivisions, division) {
  if (!DIVISIONS.includes(division)) return false;
  if (role === 'super_admin') return true;
  return Array.isArray(assignedDivisions) && assignedDivisions.includes(division);
}

export function hasBrandAccess(role, assignedBrandIds, brandId) {
  if (role === 'super_admin') return true;
  if (role !== 'brand_manager' || !brandId) return false;
  return Array.isArray(assignedBrandIds)
    && assignedBrandIds.some((assignedId) => String(assignedId) === String(brandId));
}

export function validateRoleAssignments(role, divisions) {
  if (!Array.isArray(divisions) || divisions.some((division) => !DIVISIONS.includes(division))) {
    return 'Divisions must contain only GT, MT, or PHC.';
  }

  if (role === 'admin' && divisions.length === 0) {
    return 'Admins must be assigned at least one division.';
  }

  if (role === 'merchandiser' && divisions.length !== 1) {
    return 'Merchandisers must be assigned exactly one division.';
  }

  if (new Set(divisions).size !== divisions.length) {
    return 'A division cannot be assigned more than once.';
  }

  return null;
}