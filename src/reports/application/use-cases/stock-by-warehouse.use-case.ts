import { Role } from '@prisma/client';
import { ForbiddenException, Injectable } from '@nestjs/common';
import {
  PaginationQuery,
  ReportsRepository,
} from '../../domain/repositories/reports.repository';

type ReportActor = {
  role: Role;
  warehouseId: string | null;
};

@Injectable()
export class StockByWarehouseUseCase {
  constructor(private readonly reportsRepository: ReportsRepository) {}

  execute(warehouseId: string, pagination: unknown, actor: ReportActor) {
    if (
      actor.role === Role.OPERATOR &&
      (!actor.warehouseId || actor.warehouseId !== warehouseId)
    ) {
      throw new ForbiddenException(
        'You can only access stock for your assigned warehouse.',
      );
    }

    return this.reportsRepository.getStockByWarehouse(
      warehouseId,
      this.toPaginationQuery(pagination),
    );
  }

  private toPaginationQuery(input: unknown): PaginationQuery {
    if (!input || typeof input !== 'object') return {};

    const record = input as Record<string, unknown>;

    return {
      page: this.parsePositiveInt(record.page),
      limit: this.parsePositiveInt(record.limit),
    };
  }

  private parsePositiveInt(value: unknown): number | undefined {
    if (typeof value !== 'string' && typeof value !== 'number') {
      return undefined;
    }

    const parsed =
      typeof value === 'number' ? value : Number.parseInt(value, 10);

    if (!Number.isFinite(parsed) || parsed <= 0) {
      return undefined;
    }

    return Math.floor(parsed);
  }
}
