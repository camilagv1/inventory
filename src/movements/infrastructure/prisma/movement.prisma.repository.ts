import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../database/prisma.service';
import {
  CreateMovementData,
  FindMovementsQuery,
  MovementRepository,
  MovementTransactionRepository,
} from '../../domain/repositories/movement.repository';

@Injectable()
export class MovementPrismaRepository implements MovementRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(query: FindMovementsQuery) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;
    const skip = (page - 1) * limit;

    return this.prisma.stockMovement.findMany({
      where: {
        productId: query.productId,
        warehouseId: query.warehouseId,
        type: query.type,
      },
      orderBy: { createdAt: 'desc' },
      skip,
      take: limit,
    });
  }

  async runInTransaction<T>(
    callback: (repository: MovementTransactionRepository) => Promise<T>,
  ): Promise<T> {
    return this.prisma.$transaction(async (tx) => {
      const repository: MovementTransactionRepository = {
        getStock: async (productId: string, warehouseId: string) => {
          const [entries, exits] = await Promise.all([
            tx.stockMovement.aggregate({
              _sum: { quantity: true },
              where: {
                productId,
                warehouseId,
                type: 'ENTRADA',
              },
            }),
            tx.stockMovement.aggregate({
              _sum: { quantity: true },
              where: {
                productId,
                warehouseId,
                type: 'SALIDA',
              },
            }),
          ]);

          return (entries._sum.quantity ?? 0) - (exits._sum.quantity ?? 0);
        },
        create: async (data: CreateMovementData) =>
          tx.stockMovement.create({
            data: {
              productId: data.productId,
              warehouseId: data.warehouseId,
              userId: data.userId,
              type: data.type,
              quantity: data.quantity,
              notes: data.notes ?? null,
            },
          }),
      };

      return callback(repository);
    });
  }
}
