import { MovementType, StockMovement } from '@prisma/client';

export type CreateMovementData = {
  productId: string;
  warehouseId: string;
  userId: string;
  type: MovementType;
  quantity: number;
  notes?: string | null;
};

export type FindMovementsQuery = {
  productId?: string;
  warehouseId?: string;
  type?: MovementType;
  page?: number;
  limit?: number;
};

export type MovementTransactionRepository = {
  getStock(productId: string, warehouseId: string): Promise<number>;
  create(data: CreateMovementData): Promise<StockMovement>;
};

export abstract class MovementRepository {
  abstract findAll(query: FindMovementsQuery): Promise<StockMovement[]>;
  abstract runInTransaction<T>(
    callback: (repository: MovementTransactionRepository) => Promise<T>,
  ): Promise<T>;
}
