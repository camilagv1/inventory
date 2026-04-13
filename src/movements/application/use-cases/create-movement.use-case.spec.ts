import { UnprocessableEntityException } from '@nestjs/common';
import { MovementType, type StockMovement } from '@prisma/client';
import type {
  CreateMovementData,
  MovementTransactionRepository,
} from '../../domain/repositories/movement.repository';
import { MovementRepository } from '../../domain/repositories/movement.repository';
import { CreateMovementUseCase } from './create-movement.use-case';

class MovementRepositoryMock extends MovementRepository {
  findAll = jest.fn<Promise<StockMovement[]>, []>();
  transactionRepository: jest.Mocked<MovementTransactionRepository> = {
    getStock: jest.fn(),
    create: jest.fn(),
  };

  runInTransaction = jest.fn(
    async <T>(
      callback: (repository: MovementTransactionRepository) => Promise<T>,
    ): Promise<T> => callback(this.transactionRepository),
  ) as jest.Mock<
    Promise<unknown>,
    [(repository: MovementTransactionRepository) => Promise<unknown>]
  > & {
    <T>(
      callback: (repository: MovementTransactionRepository) => Promise<T>,
    ): Promise<T>;
  };
}

describe('CreateMovementUseCase', () => {
  let repository: MovementRepositoryMock;
  let useCase: CreateMovementUseCase;

  beforeEach(() => {
    repository = new MovementRepositoryMock();
    useCase = new CreateMovementUseCase(repository);
  });

  it('creates a movement when the stock is sufficient', async () => {
    const movement: StockMovement = {
      id: '550e8400-e29b-41d4-a716-446655440100',
      productId: '550e8400-e29b-41d4-a716-446655440000',
      warehouseId: '550e8400-e29b-41d4-a716-446655440001',
      userId: '550e8400-e29b-41d4-a716-446655440010',
      type: MovementType.SALIDA,
      quantity: 3,
      notes: 'despacho',
      createdAt: new Date('2026-04-12T18:00:00.000Z'),
    };

    repository.transactionRepository.getStock.mockResolvedValue(10);
    repository.transactionRepository.create.mockResolvedValue(movement);

    const result = await useCase.execute(
      {
        productId: movement.productId,
        warehouseId: movement.warehouseId,
        type: MovementType.SALIDA,
        quantity: 3,
        notes: '  despacho  ',
      },
      {
        id: movement.userId,
        role: 'OPERATOR',
        warehouseId: movement.warehouseId,
      },
    );

    expect(result).toEqual(movement);
    expect(repository.transactionRepository.create.mock.calls[0][0]).toEqual({
      productId: movement.productId,
      warehouseId: movement.warehouseId,
      userId: movement.userId,
      type: MovementType.SALIDA,
      quantity: 3,
      notes: 'despacho',
    } satisfies CreateMovementData);
  });

  it('rejects invalid quantities before opening a transaction', async () => {
    await expect(
      useCase.execute(
        {
          productId: 'product-id',
          warehouseId: 'warehouse-id',
          type: MovementType.ENTRADA,
          quantity: 0,
        },
        {
          id: 'user-id',
          role: 'ADMIN',
          warehouseId: null,
        },
      ),
    ).rejects.toBeInstanceOf(UnprocessableEntityException);

    expect(repository.runInTransaction).not.toHaveBeenCalled();
  });

  it('rejects operators that try to use another warehouse', async () => {
    await expect(
      useCase.execute(
        {
          productId: 'product-id',
          warehouseId: 'warehouse-2',
          type: MovementType.ENTRADA,
          quantity: 5,
        },
        {
          id: 'user-id',
          role: 'OPERATOR',
          warehouseId: 'warehouse-1',
        },
      ),
    ).rejects.toBeInstanceOf(UnprocessableEntityException);

    expect(repository.runInTransaction).not.toHaveBeenCalled();
  });

  it('rejects outputs when the stock is insufficient', async () => {
    repository.transactionRepository.getStock.mockResolvedValue(1);

    await expect(
      useCase.execute(
        {
          productId: 'product-id',
          warehouseId: 'warehouse-id',
          type: MovementType.SALIDA,
          quantity: 2,
        },
        {
          id: 'user-id',
          role: 'ADMIN',
          warehouseId: null,
        },
      ),
    ).rejects.toBeInstanceOf(UnprocessableEntityException);
  });
});
