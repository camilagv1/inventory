import { Test, TestingModule } from '@nestjs/testing';
import {
  CreateWarehouseUseCase,
  DeleteWarehouseUseCase,
  FindWarehouseByIdUseCase,
  FindWarehousesUseCase,
  UpdateWarehouseUseCase,
} from '../../application/use-cases/create-warehouses';
import { WarehouseController } from './warehouses.controller';

describe('WarehousesController', () => {
  let controller: WarehouseController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [WarehouseController],
      providers: [
        { provide: CreateWarehouseUseCase, useValue: { execute: jest.fn() } },
        { provide: FindWarehousesUseCase, useValue: { execute: jest.fn() } },
        { provide: FindWarehouseByIdUseCase, useValue: { execute: jest.fn() } },
        { provide: UpdateWarehouseUseCase, useValue: { execute: jest.fn() } },
        { provide: DeleteWarehouseUseCase, useValue: { execute: jest.fn() } },
      ],
    }).compile();

    controller = module.get<WarehouseController>(WarehouseController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
