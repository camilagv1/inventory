import { User } from '../entities/user.entity';
import type { UserRole } from '../types/user-role.type';

export type CreateUserData = {
  email: string;
  passwordHash: string;
  role: UserRole;
  warehouseId: string | null;
};

export type UpdateUserData = Partial<CreateUserData>;

export type FindUsersQuery = {
  page?: number;
  limit?: number;
};

export abstract class UserRepository {
  abstract create(data: CreateUserData): Promise<User>;
  abstract findAll(query: FindUsersQuery): Promise<User[]>;
  abstract findById(id: string): Promise<User | null>;
  abstract update(id: string, data: UpdateUserData): Promise<User>;
  abstract softDelete(id: string): Promise<void>;
}
