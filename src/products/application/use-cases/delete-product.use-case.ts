import { Injectable, UnprocessableEntityException } from '@nestjs/common';
import { ProductRepository } from '../../domain/repositories/product.repository';

@Injectable()
export class DeleteProductUseCase {
  constructor(private repo: ProductRepository) {}

  async execute(id: string): Promise<void> {
    const hasMovements = await this.repo.hasMovements(id);
    if (hasMovements) {
      throw new UnprocessableEntityException(
        'Cannot delete product: it has associated movements',
      );
    }

    await this.repo.softDelete(id);
  }
}
