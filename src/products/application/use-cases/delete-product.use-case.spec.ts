import { UnprocessableEntityException } from '@nestjs/common';
import { Product } from '../../domain/entities/product.entity';
import {
  CreateProductData,
  ProductRepository,
  UpdateProductData,
} from '../../domain/repositories/product.repository';
import { DeleteProductUseCase } from './delete-product.use-case';

class ProductRepositoryMock extends ProductRepository {
  create = jest.fn<Promise<Product>, [CreateProductData]>();
  findAll = jest.fn<Promise<Product[]>, []>();
  findById = jest.fn<Promise<Product | null>, [string]>();
  update = jest.fn<Promise<Product>, [string, UpdateProductData]>();
  softDelete = jest.fn<Promise<void>, [string]>();
  hasMovements = jest.fn<Promise<boolean>, [string]>();
}

describe('DeleteProductUseCase', () => {
  it('throws 422 when the product has movements', async () => {
    const repo = new ProductRepositoryMock();
    repo.hasMovements.mockResolvedValue(true);

    const useCase = new DeleteProductUseCase(repo);

    await expect(useCase.execute('product-id')).rejects.toBeInstanceOf(
      UnprocessableEntityException,
    );
    expect(repo.softDelete).not.toHaveBeenCalled();
  });

  it('soft deletes when the product has no movements', async () => {
    const repo = new ProductRepositoryMock();
    repo.softDelete.mockResolvedValue(undefined);
    repo.hasMovements.mockResolvedValue(false);

    const useCase = new DeleteProductUseCase(repo);

    await useCase.execute('product-id');

    expect(repo.softDelete).toHaveBeenCalledWith('product-id');
  });
});
