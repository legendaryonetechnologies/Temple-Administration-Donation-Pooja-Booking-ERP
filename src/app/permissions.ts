import type { UserRole } from '@/types/models';

export type PermissionAction =
  | 'view'
  | 'create'
  | 'edit'
  | 'archive'
  | 'restore'
  | 'assign'
  | 'review'
  | 'approve'
  | 'export'
  | 'manage_settings';

export const ALL_ROLES: UserRole[] = [
  'Super Administrator',
  'Temple Administrator',
  'Trustee',
  'Executive Officer',
  'Accountant',
  'Cashier',
  'Booking Counter Executive',
  'Chief Priest',
  'Priest',
  'Festival Coordinator',
  'Annadanam Manager',
  'Kitchen Supervisor',
  'Prasadam Counter Executive',
  'Inventory Manager',
  'Property Manager',
  'Accommodation Manager',
  'Maintenance Manager',
  'Volunteer Coordinator',
  'Compliance Officer',
  'Devotee Demo User',
];

export const ROLE_MODULES: Record<UserRole, string[]> = {
  'Super Administrator': ['*'],
  'Temple Administrator': ['*'],
  Trustee: ['dashboard', 'temples', 'devotees', 'bookings', 'donations', 'festivals', 'finance', 'reports', 'committee', 'assets', 'compliance', 'documents'],
  'Executive Officer': ['*'],
  Accountant: ['dashboard', 'donations', 'finance', 'reports', 'assets', 'procurement', 'bookings', 'documents'],
  Cashier: ['dashboard', 'bookings', 'donations', 'shop', 'prasadam', 'finance'],
  'Booking Counter Executive': ['dashboard', 'devotees', 'bookings', 'darshan', 'donations', 'portal'],
  'Chief Priest': ['dashboard', 'temples', 'bookings', 'festivals', 'hr', 'inventory'],
  Priest: ['dashboard', 'bookings', 'temples', 'festivals'],
  'Festival Coordinator': ['dashboard', 'festivals', 'bookings', 'annadanam', 'hr', 'donations', 'reports'],
  'Annadanam Manager': ['dashboard', 'annadanam', 'inventory', 'donations', 'reports'],
  'Kitchen Supervisor': ['dashboard', 'annadanam', 'inventory'],
  'Prasadam Counter Executive': ['dashboard', 'annadanam', 'shop', 'inventory'],
  'Inventory Manager': ['dashboard', 'inventory', 'annadanam', 'shop', 'assets', 'reports'],
  'Property Manager': ['dashboard', 'assets', 'finance', 'documents', 'reports'],
  'Accommodation Manager': ['dashboard', 'facilities', 'devotees', 'reports'],
  'Maintenance Manager': ['dashboard', 'facilities', 'assets', 'inventory'],
  'Volunteer Coordinator': ['dashboard', 'hr', 'festivals', 'annadanam'],
  'Compliance Officer': ['dashboard', 'admin', 'assets', 'finance', 'reports'],
  'Devotee Demo User': ['portal'],
};

export function canAccessModule(role: UserRole, moduleKey: string): boolean {
  const allowed = ROLE_MODULES[role] ?? [];
  if (allowed.includes('*')) return true;
  return allowed.includes(moduleKey);
}

export function canPerformAction(role: UserRole, action: PermissionAction): boolean {
  if (role === 'Super Administrator' || role === 'Temple Administrator' || role === 'Executive Officer') {
    return true;
  }
  if (role === 'Devotee Demo User') {
    return action === 'view' || action === 'create';
  }
  if (role === 'Trustee') {
    return ['view', 'review', 'approve', 'export'].includes(action);
  }
  if (action === 'manage_settings') return false;
  if (action === 'approve') return ['Accountant', 'Chief Priest', 'Compliance Officer', 'Festival Coordinator'].includes(role);
  if (action === 'archive' || action === 'restore') return ['Accountant', 'Inventory Manager', 'Property Manager'].includes(role);
  return true;
}
