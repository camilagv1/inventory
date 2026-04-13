import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../database/prisma.service';
import {
  CreateWarehouseData,
  FindWarehousesQuery,
  UpdateWarehouseData,
  WarehouseRepository,
} from '../../domain/repositories/warehouse.repository';

@Injectable()
export class WarehousePrismaRepository implements WarehouseRepository {
  constructor(private readonly prisma: PrismaService) {}

  async create(data: CreateWarehouseData) {
    return this.prisma.$transaction((tx) =>
      tx.warehouse.create({
        data: {
          name: data.name,
          location: data.location,
          capacity: data.capacity,
          isActive: data.isActive ?? true,
        },
      }),
    );
  }

  findAll(query?: FindWarehousesQuery) {
    const page = query?.page && query.page > 0 ? query.page : 1;
    const limit = query?.limit && query.limit > 0 ? query.limit : 10;

    return this.prisma.warehouse.findMany({
      where: { deletedAt: null, isActive: true },
      orderBy: { name: 'asc' },
      skip: (page - 1) * limit,
      take: limit,
    });
  }

  findById(id: string) {
    return this.prisma.warehouse.findFirst({
      where: { id, deletedAt: null },
    });
  }

  async update(id: string, data: UpdateWarehouseData) {
    return this.prisma.$transaction((tx) =>
      tx.warehouse.update({
        where: { id },
        data: {
          name: data.name,
          location: data.location,
          capacity: data.capacity,
          isActive: data.isActive,
        },
      }),
    );
  }

  async softDelete(id: string): Promise<void> {
    await this.prisma.warehouse.update({
      where: { id },
      data: { deletedAt: new Date() },
    });
  }
}
