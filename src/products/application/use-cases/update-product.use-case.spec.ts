import { DomainException } from '../../../shared/exceptions/domain.exception';
import { Product } from '../../domain/entities/product.entity';
import {
  CreateProductData,
  ProductRepository,
  UpdateProductData,
} from '../../domain/repositories/product.repository';
import { UpdateProductUseCase } from './update-product.use-case';

class ProductRepositoryMock extends ProductRepository {
  create = jest.fn<Promise<Product>, [CreateProductData]>();
  findAll = jest.fn<Promise<Product[]>, []>();
  findById = jest.fn<Promise<Product | null>, [string]>();
  update = jest.fn<Promise<Product>, [string, UpdateProductData]>();
  softDelete = jest.fn<Promise<void>, [string]>();
  hasMovements = jest.fn<Promise<boolean>, [string]>();
}

describe('UpdateProductUseCase', () => {
  it('validates the SKU before updating', async () => {
    const repository = new ProductRepositoryMock();
    const product = new Product(
      '550e8400-e29b-41d4-a716-446655440000',
      'SKU-A1',
      'Mouse',
      'Optico',
      'unidad',
      5,
    );
    repository.update.mockResolvedValue(product);

    const useCase = new UpdateProductUseCase(repository);

    await useCase.execute(product.id, { sku: 'SKU-A1', name: 'Mouse' });

    expect(repository.update).toHaveBeenCalledWith(product.id, {
      sku: 'SKU-A1',
      name: 'Mouse',
    });
  });

  it('throws when the SKU is invalid', async () => {
    const repository = new ProductRepositoryMock();
    const useCase = new UpdateProductUseCase(repository);

    await expect(
      useCase.execute('product-id', { sku: 'bad' }),
    ).rejects.toBeInstanceOf(DomainException);
  });
});
