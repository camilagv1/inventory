import { Injectable } from '@nestjs/common';
import { Product } from '../../domain/entities/product.entity';
import {
  ProductRepository,
  UpdateProductData,
} from '../../domain/repositories/product.repository';
import { SKU } from '../../domain/value-objects/sku.vo';

@Injectable()
export class UpdateProductUseCase {
  constructor(private repo: ProductRepository) {}

  async execute(id: string, data: UpdateProductData): Promise<Product> {
    const sku = data.sku ? new SKU(data.sku).getValue() : undefined;
    return this.repo.update(id, { ...data, sku });
  }
}
