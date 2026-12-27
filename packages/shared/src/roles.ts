import type { StaffPermissionKey, UserRole } from '@campus/types';

const ROLE_RANK: Record<UserRole, number> = {
  student: 1,
  staff: 2,
  super_admin: 3,
};

export function hasMinimumRole(role: UserRole, minimum: UserRole): boolean {
  return ROLE_RANK[role] >= ROLE_RANK[minimum];
}

export function isStaffOrAdmin(role: UserRole): boolean {
  return hasMinimumRole(role, 'staff');
}

export function isSuperAdmin(role: UserRole): boolean {
  return role === 'super_admin';
}

export function canAccessStaffPermission(
  role: UserRole,
  grantedPermissions: readonly StaffPermissionKey[],
  required: StaffPermissionKey,
): boolean {
  if (role === 'super_admin') return true;
  if (role !== 'staff') return false;
  return grantedPermissions.includes(required);
}

export function getDefaultHomeRoute(role: UserRole): string {
  switch (role) {
    case 'super_admin':
      return '/admin/dashboard';
    case 'staff':
      return '/staff/dashboard';
    default:
      return '/dashboard';
  }
}
