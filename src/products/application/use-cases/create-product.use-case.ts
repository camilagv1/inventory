import { Injectable } from '@nestjs/common';
import {
  CreateProductData,
  ProductRepository,
} from '../../domain/repositories/product.repository';
import { SKU } from '../../domain/value-objects/sku.vo';
import { Product } from '../../domain/entities/product.entity';

@Injectable()
export class CreateProductUseCase {
  constructor(private repo: ProductRepository) {}

  async execute(data: CreateProductData): Promise<Product> {
    const sku = new SKU(data.sku); // validación dominio

    return this.repo.create({
      ...data,
      sku: sku.getValue(),
    });
  }
}
