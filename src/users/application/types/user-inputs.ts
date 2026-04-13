import type { UserRole } from '../../domain/types/user-role.type';

export type CreateUserInput = {
  email: string;
  password: string;
  role: UserRole;
  warehouseId?: string;
};

export type UpdateUserInput = {
  email?: string;
  password?: string;
  role?: UserRole;
  warehouseId?: string | null;
};
