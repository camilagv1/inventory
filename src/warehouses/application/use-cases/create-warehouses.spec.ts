import { NotFoundException } from '@nestjs/common';
import { Warehouse } from '../../domain/entities/warehouse.entity';
import {
  CreateWarehouseData,
  FindWarehousesQuery,
  UpdateWarehouseData,
  WarehouseRepository,
} from '../../domain/repositories/warehouse.repository';
import {
  CreateWarehouseUseCase,
  DeleteWarehouseUseCase,
  FindWarehouseByIdUseCase,
  FindWarehousesUseCase,
  UpdateWarehouseUseCase,
} from './create-warehouses';

class WarehouseRepositoryMock extends WarehouseRepository {
  create = jest.fn<Promise<Warehouse>, [CreateWarehouseData]>();
  findAll = jest.fn<Promise<Warehouse[]>, [FindWarehousesQuery?]>();
  findById = jest.fn<Promise<Warehouse | null>, [string]>();
  update = jest.fn<Promise<Warehouse>, [string, UpdateWarehouseData]>();
  softDelete = jest.fn<Promise<void>, [string]>();
}

describe('Warehouse use cases', () => {
  let repository: WarehouseRepositoryMock;
  let warehouse: Warehouse;

  beforeEach(() => {
    repository = new WarehouseRepositoryMock();
    warehouse = new Warehouse(
      '550e8400-e29b-41d4-a716-446655440000',
      'Bodega Norte',
      'Bogota',
      null,
    );
  });

  it('creates a warehouse', async () => {
    repository.create.mockResolvedValue(warehouse);
    const useCase = new CreateWarehouseUseCase(repository);

    await useCase.execute({
      name: 'Bodega Norte',
      location: 'Bogota',
      capacity: 5000,
    });

    expect(repository.create).toHaveBeenCalledWith({
      name: 'Bodega Norte',
      location: 'Bogota',
      capacity: 5000,
    });
  });

  it('parses pagination for warehouse lists and ignores invalid values', async () => {
    repository.findAll.mockResolvedValue([]);
    const useCase = new FindWarehousesUseCase(repository);

    await useCase.execute({ page: '2', limit: '10' });
    await useCase.execute({ page: '0', limit: '-1' });

    expect(repository.findAll).toHaveBeenNthCalledWith(1, {
      page: 2,
      limit: 10,
    });
    expect(repository.findAll).toHaveBeenNthCalledWith(2, {
      page: undefined,
      limit: undefined,
    });
  });

  it('returns a warehouse by id and throws when missing', async () => {
    repository.findById
      .mockResolvedValueOnce(warehouse)
      .mockResolvedValueOnce(null);
    const useCase = new FindWarehouseByIdUseCase(repository);

    await expect(useCase.execute(warehouse.id)).resolves.toBe(warehouse);
    await expect(useCase.execute('missing-warehouse')).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });

  it('updates a warehouse', async () => {
    repository.update.mockResolvedValue(warehouse);
    const useCase = new UpdateWarehouseUseCase(repository);

    await useCase.execute(warehouse.id, { isActive: false });

    expect(repository.update).toHaveBeenCalledWith(warehouse.id, {
      isActive: false,
    });
  });

  it('soft deletes a warehouse', async () => {
    repository.softDelete.mockResolvedValue(undefined);
    const useCase = new DeleteWarehouseUseCase(repository);

    await useCase.execute(warehouse.id);

    expect(repository.softDelete).toHaveBeenCalledWith(warehouse.id);
  });
});
