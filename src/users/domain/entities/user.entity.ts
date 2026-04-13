import type { UserRole } from '../types/user-role.type';

export class User {
  constructor(
    public readonly id: string,
    public email: string,
    public role: UserRole,
    public warehouseId: string | null,
    public deletedAt: Date | null,
  ) {}
}
