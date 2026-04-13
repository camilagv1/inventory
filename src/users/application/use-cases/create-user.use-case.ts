import { Injectable, UnprocessableEntityException } from '@nestjs/common';
import { UserRepository } from '../../domain/repositories/user.repository';
import * as bcrypt from 'bcrypt';
import type { User } from '../../domain/entities/user.entity';
import type { CreateUserInput } from '../types/user-inputs';

@Injectable()
export class CreateUserUseCase {
  constructor(private repo: UserRepository) {}

  async execute(data: CreateUserInput): Promise<User> {
    if (data.role === 'OPERATOR' && !data.warehouseId) {
      throw new UnprocessableEntityException(
        'warehouseId is required for OPERATOR',
      );
    }

    const passwordHash = await bcrypt.hash(data.password, 10);
    return this.repo.create({
      email: data.email,
      passwordHash,
      role: data.role,
      warehouseId: data.role === 'OPERATOR' ? data.warehouseId! : null,
    });
  }
}
