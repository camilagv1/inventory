import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../database/prisma.service';
import { User } from '../../domain/entities/user.entity';
import {
  CreateUserData,
  FindUsersQuery,
  UpdateUserData,
  UserRepository,
} from '../../domain/repositories/user.repository';

@Injectable()
export class UserPrismaRepository implements UserRepository {
  constructor(private readonly prisma: PrismaService) {}

  async create(data: CreateUserData): Promise<User> {
    const created = await this.prisma.$transaction((tx) =>
      tx.user.create({
        data: {
          email: data.email,
          passwordHash: data.passwordHash,
          role: data.role,
          warehouse: data.warehouseId
            ? { connect: { id: data.warehouseId } }
            : undefined,
        },
      }),
    );

    return this.findByIdOrThrow(created.id);
  }

  async findAll(query: FindUsersQuery): Promise<User[]> {
    const page = query.page && query.page > 0 ? query.page : 1;
    const limit = query.limit && query.limit > 0 ? query.limit : 10;

    const users = await this.prisma.user.findMany({
      where: { deletedAt: null },
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * limit,
      take: limit,
      select: {
        id: true,
        email: true,
        role: true,
        warehouseId: true,
        deletedAt: true,
      },
    });

    return users.map((user) =>
      this.toDomain({
        id: user.id,
        email: user.email,
        role: user.role as 'ADMIN' | 'OPERATOR',
        warehouseId: user.warehouseId,
        deletedAt: user.deletedAt,
      }),
    );
  }

  async findById(id: string): Promise<User | null> {
    const user = await this.prisma.user.findFirst({
      where: { id, deletedAt: null },
      select: {
        id: true,
        email: true,
        role: true,
        warehouseId: true,
        deletedAt: true,
      },
    });

    if (!user) return null;

    return this.toDomain({
      id: user.id,
      email: user.email,
      role: user.role as 'ADMIN' | 'OPERATOR',
      warehouseId: user.warehouseId,
      deletedAt: user.deletedAt,
    });
  }

  async update(id: string, data: UpdateUserData): Promise<User> {
    const updated = await this.prisma.$transaction((tx) =>
      tx.user.update({
        where: { id },
        data: {
          email: data.email,
          role: data.role,
          passwordHash: data.passwordHash,
          warehouse:
            data.warehouseId === undefined
              ? undefined
              : data.warehouseId === null
                ? { disconnect: true }
                : { connect: { id: data.warehouseId } },
        },
      }),
    );

    return this.findByIdOrThrow(updated.id);
  }

  async softDelete(id: string): Promise<void> {
    await this.prisma.$transaction((tx) =>
      tx.user.update({
        where: { id },
        data: { deletedAt: new Date() },
      }),
    );
  }

  private async findByIdOrThrow(id: string): Promise<User> {
    const user = await this.findById(id);
    if (!user) throw new Error('User not found after write');
    return user;
  }

  private toDomain(user: {
    id: string;
    email: string;
    role: 'ADMIN' | 'OPERATOR';
    warehouseId: string | null;
    deletedAt: Date | null;
  }): User {
    return new User(
      user.id,
      user.email,
      user.role,
      user.warehouseId,
      user.deletedAt,
    );
  }
}
