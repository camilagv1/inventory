import { ForbiddenException } from '@nestjs/common';
import { Role, type StockMovement } from '@prisma/client';
import {
  ReportsRepository,
  type LowStockAlert,
  type MovementFilters,
  type PaginationQuery,
  type StockByWarehouseItem,
} from '../../domain/repositories/reports.repository';
import { AlertsUseCase } from './alerts.use-case';
import { MovementsByProductUseCase } from './movements-by-product.use-case';
import { StockByWarehouseUseCase } from './stock-by-warehouse.use-case';

class ReportsRepositoryMock extends ReportsRepository {
  getStockByWarehouse = jest.fn<
    Promise<StockByWarehouseItem[]>,
    [string, PaginationQuery?]
  >();
  getMovementsByProduct = jest.fn<
    Promise<StockMovement[]>,
    [string, MovementFilters]
  >();
  getLowStockProducts = jest.fn<
    Promise<LowStockAlert[]>,
    [PaginationQuery?, string?]
  >();
}

describe('Report use cases', () => {
  let repository: ReportsRepositoryMock;

  beforeEach(() => {
    repository = new ReportsRepositoryMock();
  });

  it('allows admins to request stock by warehouse with pagination', async () => {
    repository.getStockByWarehouse.mockResolvedValue([]);
    const useCase = new StockByWarehouseUseCase(repository);

    await useCase.execute(
      'warehouse-id',
      { page: '2', limit: '10' },
      { role: Role.ADMIN, warehouseId: null },
    );

    expect(repository.getStockByWarehouse).toHaveBeenCalledWith(
      'warehouse-id',
      {
        page: 2,
        limit: 10,
      },
    );
  });

  it('blocks operators from requesting another warehouse stock', () => {
    const useCase = new StockByWarehouseUseCase(repository);

    expect(() =>
      useCase.execute(
        'warehouse-2',
        {},
        { role: Role.OPERATOR, warehouseId: 'warehouse-1' },
      ),
    ).toThrow(ForbiddenException);
  });

  it('forces product movement history to the operator warehouse', async () => {
    repository.getMovementsByProduct.mockResolvedValue([]);
    const useCase = new MovementsByProductUseCase(repository);

    await useCase.execute(
      'product-id',
      {
        warehouseId: 'warehouse-2',
        type: 'SALIDA',
        startDate: '2026-04-01T00:00:00.000Z',
        endDate: '2026-04-12T00:00:00.000Z',
        page: '3',
        limit: '4',
      },
      { role: Role.OPERATOR, warehouseId: 'warehouse-1' },
    );

    expect(repository.getMovementsByProduct).toHaveBeenCalledWith(
      'product-id',
      expect.objectContaining({
        warehouseId: 'warehouse-1',
        type: 'SALIDA',
        page: 3,
        limit: 4,
      }),
    );
    expect(
      repository.getMovementsByProduct.mock.calls[0][1].startDate,
    ).toBeInstanceOf(Date);
    expect(
      repository.getMovementsByProduct.mock.calls[0][1].endDate,
    ).toBeInstanceOf(Date);
  });

  it('passes no warehouse filter to admin alerts', async () => {
    repository.getLowStockProducts.mockResolvedValue([]);
    const useCase = new AlertsUseCase(repository);

    await useCase.execute(
      { page: '1', limit: '5' },
      { role: Role.ADMIN, warehouseId: null },
    );

    expect(repository.getLowStockProducts).toHaveBeenCalledWith(
      { page: 1, limit: 5 },
      undefined,
    );
  });

  it('filters alerts by warehouse before pagination for operators', async () => {
    repository.getLowStockProducts.mockResolvedValue([]);
    const useCase = new AlertsUseCase(repository);

    await useCase.execute(
      { page: '2', limit: '2' },
      { role: Role.OPERATOR, warehouseId: 'warehouse-1' },
    );

    expect(repository.getLowStockProducts).toHaveBeenCalledWith(
      { page: 2, limit: 2 },
      'warehouse-1',
    );
  });
});
