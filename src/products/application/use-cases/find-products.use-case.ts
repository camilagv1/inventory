import { Injectable } from '@nestjs/common';
import { Product } from '../../domain/entities/product.entity';
import {
  FindProductsQuery,
  ProductRepository,
} from '../../domain/repositories/product.repository';

@Injectable()
export class FindProductsUseCase {
  constructor(private readonly repo: ProductRepository) {}

  async execute(input?: unknown): Promise<Product[]> {
    return this.repo.findAll(this.toQuery(input));
  }

  private toQuery(input: unknown): FindProductsQuery {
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
