export const ROLE_LABELS = {
  super_admin: 'Super Admin',
  admin: 'Admin',
  brand_manager: 'Brand Manager',
  report_viewer: 'Report Viewer',
  merchandiser: 'Merchandiser',
};

export const ROLE_HOME = {
  super_admin: '/home/super-admin',
  admin: '/home/admin',
  brand_manager: '/home/brand-manager',
  report_viewer: '/home/report-viewer',
  merchandiser: '/home/merchandiser',
};

export function roleLabel(role) {
  const slug = typeof role === 'string' ? role : role?.slug;
  return role?.name || ROLE_LABELS[slug] || slug?.replaceAll('_', ' ') || 'Team member';
}

export function displayName(user) {
  return user?.fullName || user?.username || user?.email || 'Team member';
}