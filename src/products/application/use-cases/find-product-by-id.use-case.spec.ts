import { NotFoundException } from '@nestjs/common';
import { Product } from '../../domain/entities/product.entity';
import {
  CreateProductData,
  ProductRepository,
  UpdateProductData,
} from '../../domain/repositories/product.repository';
import { FindProductByIdUseCase } from './find-product-by-id.use-case';

class ProductRepositoryMock extends ProductRepository {
  create = jest.fn<Promise<Product>, [CreateProductData]>();
  findAll = jest.fn<Promise<Product[]>, []>();
  findById = jest.fn<Promise<Product | null>, [string]>();
  update = jest.fn<Promise<Product>, [string, UpdateProductData]>();
  softDelete = jest.fn<Promise<void>, [string]>();
  hasMovements = jest.fn<Promise<boolean>, [string]>();
}

describe('FindProductByIdUseCase', () => {
  it('returns the product when it exists', async () => {
    const repository = new ProductRepositoryMock();
    const product = new Product(
      '550e8400-e29b-41d4-a716-446655440000',
      'SKU-A1',
      'Mouse',
      'Optico',
      'unidad',
      5,
    );
    repository.findById.mockResolvedValue(product);

    const useCase = new FindProductByIdUseCase(repository);

    await expect(useCase.execute(product.id)).resolves.toBe(product);
  });

  it('throws 404 when the product does not exist', async () => {
    const repository = new ProductRepositoryMock();
    repository.findById.mockResolvedValue(null);

    const useCase = new FindProductByIdUseCase(repository);

    await expect(useCase.execute('missing-product')).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });
});
