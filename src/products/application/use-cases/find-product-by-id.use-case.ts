import { Injectable, NotFoundException } from '@nestjs/common';
import { Product } from '../../domain/entities/product.entity';
import { ProductRepository } from '../../domain/repositories/product.repository';

@Injectable()
export class FindProductByIdUseCase {
  constructor(private repo: ProductRepository) {}

  async execute(id: string): Promise<Product> {
    const product = await this.repo.findById(id);

    if (!product) {
      throw new NotFoundException('Product not found');
    }

    return product;
  }
}
