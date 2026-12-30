export function toSafeUser(user) {
  const role = user.role?.slug
    ? { slug: user.role.slug, name: user.role.name }
    : user.role;

  return {
    id: String(user._id),
    fullName: user.fullName,
    username: user.username,
    email: user.email,
    mobileNumber: user.mobileNumber,
    role,
    permissions: user.role?.permissions?.map((permission) => permission.slug) ?? [],
    assignedDivisions: user.assignedDivisions,
    assignedBrandIds: user.assignedBrandIds.map(String),
    assignedRoute: user.assignedRoute ? String(user.assignedRoute) : null,
    isActive: user.isActive,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
}