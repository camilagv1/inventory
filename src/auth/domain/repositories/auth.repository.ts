import { Role } from '@prisma/client';

export type AuthUserRecord = {
  id: string;
  email: string;
  passwordHash: string;
  role: Role;
  warehouseId: string | null;
};

export abstract class AuthRepository {
  abstract findActiveUserByEmail(email: string): Promise<AuthUserRecord | null>;
  abstract findWarehouseIdByUserId(userId: string): Promise<string | null>;
}
