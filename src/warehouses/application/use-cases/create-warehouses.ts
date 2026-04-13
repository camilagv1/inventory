import { Injectable, NotFoundException } from '@nestjs/common';
import {
  CreateWarehouseData,
  FindWarehousesQuery,
  UpdateWarehouseData,
  WarehouseRepository,
} from '../../domain/repositories/warehouse.repository';

@Injectable()
export class CreateWarehouseUseCase {
  constructor(private readonly repo: WarehouseRepository) {}

  execute(data: CreateWarehouseData) {
    return this.repo.create(data);
  }
}

@Injectable()
export class FindWarehousesUseCase {
  constructor(private readonly repo: WarehouseRepository) {}

  execute(input?: unknown) {
    return this.repo.findAll(this.toQuery(input));
  }

  private toQuery(input: unknown): FindWarehousesQuery {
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

@Injectable()
export class FindWarehouseByIdUseCase {
  constructor(private readonly repo: WarehouseRepository) {}

  async execute(id: string) {
    const warehouse = await this.repo.findById(id);

    if (!warehouse) {
      throw new NotFoundException('Warehouse not found');
    }

    return warehouse;
  }
}

@Injectable()
export class UpdateWarehouseUseCase {
  constructor(private readonly repo: WarehouseRepository) {}

  execute(id: string, data: UpdateWarehouseData) {
    return this.repo.update(id, data);
  }
}

@Injectable()
export class DeleteWarehouseUseCase {
  constructor(private readonly repo: WarehouseRepository) {}

  execute(id: string) {
    return this.repo.softDelete(id);
  }
}
