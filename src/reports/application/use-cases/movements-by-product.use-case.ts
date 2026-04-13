import { Role } from '@prisma/client';
import { Injectable } from '@nestjs/common';
import {
  MovementFilters,
  ReportsRepository,
} from '../../domain/repositories/reports.repository';

type ReportActor = {
  role: Role;
  warehouseId: string | null;
};

@Injectable()
export class MovementsByProductUseCase {
  constructor(private readonly reportsRepository: ReportsRepository) {}

  execute(productId: string, filters: unknown, actor: ReportActor) {
    const movementFilters = this.toMovementFilters(filters);

    if (actor.role === Role.OPERATOR) {
      movementFilters.warehouseId = actor.warehouseId ?? undefined;
    }

    return this.reportsRepository.getMovementsByProduct(
      productId,
      movementFilters,
    );
  }

  private toMovementFilters(input: unknown): MovementFilters {
    if (!input || typeof input !== 'object') return {};

    const record = input as Record<string, unknown>;

    const warehouseId =
      typeof record.warehouseId === 'string' && record.warehouseId.trim() !== ''
        ? record.warehouseId
        : undefined;

    const type =
      record.type === 'ENTRADA' || record.type === 'SALIDA'
        ? record.type
        : undefined;

    const startDate = this.parseDate(record.startDate);
    const endDate = this.parseDate(record.endDate);

    const page = this.parsePositiveInt(record.page);
    const limit = this.parsePositiveInt(record.limit);

    return { warehouseId, type, startDate, endDate, page, limit };
  }

  private parseDate(value: unknown): Date | undefined {
    if (value instanceof Date && !Number.isNaN(value.getTime())) return value;
    if (typeof value === 'string' || typeof value === 'number') {
      const date = new Date(value);
      if (!Number.isNaN(date.getTime())) return date;
    }
    return undefined;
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
