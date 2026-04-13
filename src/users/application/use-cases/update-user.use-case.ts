import { Injectable, UnprocessableEntityException } from '@nestjs/common';
import { UserRepository } from '../../domain/repositories/user.repository';
import * as bcrypt from 'bcrypt';
import type { User } from '../../domain/entities/user.entity';
import type { UpdateUserInput } from '../types/user-inputs';

@Injectable()
export class UpdateUserUseCase {
  constructor(private repo: UserRepository) {}

  async execute(id: string, data: UpdateUserInput): Promise<User> {
    const current = await this.repo.findById(id);
    if (!current) {
      throw new UnprocessableEntityException('User not found');
    }

    const passwordHash = data.password
      ? await bcrypt.hash(data.password, 10)
      : undefined;

    const role = data.role ?? current.role;
    const warehouseId =
      role === 'OPERATOR' ? (data.warehouseId ?? current.warehouseId) : null;

    if (role === 'OPERATOR' && !warehouseId) {
      throw new UnprocessableEntityException(
        'warehouseId is required for OPERATOR',
      );
    }

    return this.repo.update(id, {
      email: data.email,
      role,
      passwordHash,
      warehouseId,
    });
  }
}
