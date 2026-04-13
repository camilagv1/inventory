import { MovementType, StockMovement } from '@prisma/client';
import { Injectable } from '@nestjs/common';
import {
  FindMovementsQuery,
  MovementRepository,
} from '../../domain/repositories/movement.repository';

@Injectable()
export class FindMovementsUseCase {
  constructor(private readonly movementRepository: MovementRepository) {}

  async execute(input: unknown): Promise<StockMovement[]> {
    return this.movementRepository.findAll(this.toFilters(input));
  }

  private toFilters(input: unknown): FindMovementsQuery {
    if (!input || typeof input !== 'object') return {};
    const record = input as Record<string, unknown>;

    const productId =
      typeof record.productId === 'string' && record.productId.trim() !== ''
        ? record.productId
        : undefined;

    const warehouseId =
      typeof record.warehouseId === 'string' && record.warehouseId.trim() !== ''
        ? record.warehouseId
        : undefined;

    const type: MovementType | undefined =
      record.type === 'ENTRADA' || record.type === 'SALIDA'
        ? record.type
        : undefined;

    const page = this.parsePositiveInt(record.page);
    const limit = this.parsePositiveInt(record.limit);

    return { productId, warehouseId, type, page, limit };
  }

  private parsePositiveInt(value: unknown): number | undefined {
    if (typeof value !== 'string' && typeof value !== 'number')
      return undefined;
    const parsed =
      typeof value === 'number' ? value : Number.parseInt(value, 10);
    if (!Number.isFinite(parsed) || parsed <= 0) return undefined;
    return Math.floor(parsed);
  }
}
