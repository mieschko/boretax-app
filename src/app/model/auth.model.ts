export interface AppUser {
  uid: string;
  email: string | null;
  firstName: string;
  lastName: string;
  displayName: string | null;
  role: UserRole;
  createdAt: string;
  createdBy?: string;
}

export type UserRole = 'admin' | 'employee' | 'readonly';