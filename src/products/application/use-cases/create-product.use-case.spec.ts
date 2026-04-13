import { DomainException } from '../../../shared/exceptions/domain.exception';
import { Product } from '../../domain/entities/product.entity';
import {
  CreateProductData,
  ProductRepository,
  UpdateProductData,
} from '../../domain/repositories/product.repository';
import { CreateProductUseCase } from './create-product.use-case';

class ProductRepositoryMock extends ProductRepository {
  create = jest.fn<Promise<Product>, [CreateProductData]>();
  findAll = jest.fn<Promise<Product[]>, []>();
  findById = jest.fn<Promise<Product | null>, [string]>();
  update = jest.fn<Promise<Product>, [string, UpdateProductData]>();
  softDelete = jest.fn<Promise<void>, [string]>();
  hasMovements = jest.fn<Promise<boolean>, [string]>();
}

describe('CreateProductUseCase', () => {
  it('creates a product when the SKU is valid', async () => {
    const repo = new ProductRepositoryMock();
    repo.create.mockResolvedValue(
      new Product(
        '550e8400-e29b-41d4-a716-446655440000',
        'SKU-A1',
        'Mouse',
        'Optico',
        'unidad',
        5,
      ),
    );

    const useCase = new CreateProductUseCase(repo);

    const result = await useCase.execute({
      sku: 'SKU-A1',
      name: 'Mouse',
      description: 'Optico',
      unit: 'unidad',
      minStockAlert: 5,
    });

    expect(repo.create).toHaveBeenCalledWith({
      sku: 'SKU-A1',
      name: 'Mouse',
      description: 'Optico',
      unit: 'unidad',
      minStockAlert: 5,
    });
    expect(result.sku).toBe('SKU-A1');
  });

  it('throws a domain exception when the SKU is invalid', async () => {
    const repo = new ProductRepositoryMock();

    const useCase = new CreateProductUseCase(repo);

    await expect(
      useCase.execute({
        sku: 'bad',
        name: 'Mouse',
        unit: 'unidad',
        minStockAlert: 5,
      }),
    ).rejects.toBeInstanceOf(DomainException);
  });
});
