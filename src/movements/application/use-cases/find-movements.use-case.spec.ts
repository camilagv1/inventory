import { MovementType, type StockMovement } from '@prisma/client';
import {
  MovementRepository,
  type FindMovementsQuery,
  type MovementTransactionRepository,
} from '../../domain/repositories/movement.repository';
import { FindMovementsUseCase } from './find-movements.use-case';

class MovementRepositoryMock extends MovementRepository {
  findAll = jest.fn<Promise<StockMovement[]>, [FindMovementsQuery]>();
  runInTransaction = jest.fn(
    async <T>(
      callback: (repository: MovementTransactionRepository) => Promise<T>,
    ) => callback({ getStock: jest.fn(), create: jest.fn() }),
  );
}

describe('FindMovementsUseCase', () => {
  it('parses filters and delegates to the repository', async () => {
    const repository = new MovementRepositoryMock();
    repository.findAll.mockResolvedValue([]);
    const useCase = new FindMovementsUseCase(repository);

    await useCase.execute({
      productId: 'product-id',
      warehouseId: 'warehouse-id',
      type: MovementType.ENTRADA,
      page: '2',
      limit: '5',
    });

    expect(repository.findAll).toHaveBeenCalledWith({
      productId: 'product-id',
      warehouseId: 'warehouse-id',
      type: MovementType.ENTRADA,
      page: 2,
      limit: 5,
    });
  });

  it('ignores invalid filters', async () => {
    const repository = new MovementRepositoryMock();
    repository.findAll.mockResolvedValue([]);
    const useCase = new FindMovementsUseCase(repository);

    await useCase.execute({
      productId: '   ',
      warehouseId: '',
      type: 'INVALID',
      page: '0',
      limit: '-1',
    });

    expect(repository.findAll).toHaveBeenCalledWith({
      productId: undefined,
      warehouseId: undefined,
      type: undefined,
      page: undefined,
      limit: undefined,
    });
  });
});
