import { Product } from '../../domain/entities/product.entity';
import {
  CreateProductData,
  ProductRepository,
  UpdateProductData,
} from '../../domain/repositories/product.repository';
import { FindProductsUseCase } from './find-products.use-case';

class ProductRepositoryMock extends ProductRepository {
  create = jest.fn<Promise<Product>, [CreateProductData]>();
  findAll = jest.fn<Promise<Product[]>, []>();
  findById = jest.fn<Promise<Product | null>, [string]>();
  update = jest.fn<Promise<Product>, [string, UpdateProductData]>();
  softDelete = jest.fn<Promise<void>, [string]>();
  hasMovements = jest.fn<Promise<boolean>, [string]>();
}

describe('FindProductsUseCase', () => {
  it('parses page and limit before delegating to the repository', async () => {
    const repo = new ProductRepositoryMock();
    repo.findAll.mockResolvedValue([
      new Product(
        '550e8400-e29b-41d4-a716-446655440000',
        'SKU-A1',
        'Mouse',
        'Optico',
        'unidad',
        5,
      ),
    ]);

    const useCase = new FindProductsUseCase(repo);

    const result = await useCase.execute({ page: '2', limit: '5' });

    expect(repo.findAll).toHaveBeenCalledWith({ page: 2, limit: 5 });
    expect(result).toHaveLength(1);
  });
});
