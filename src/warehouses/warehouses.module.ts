import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import {
  CreateWarehouseUseCase,
  DeleteWarehouseUseCase,
  FindWarehouseByIdUseCase,
  FindWarehousesUseCase,
  UpdateWarehouseUseCase,
} from './application/use-cases/create-warehouses';
import { WarehouseRepository } from './domain/repositories/warehouse.repository';
import { WarehousePrismaRepository } from './infrastructure/prisma/warehouse.prisma.repository';
import { WarehouseController } from './interface/controllers/warehouses.controller';

@Module({
  imports: [AuthModule],
  controllers: [WarehouseController],
  providers: [
    CreateWarehouseUseCase,
    FindWarehousesUseCase,
    FindWarehouseByIdUseCase,
    UpdateWarehouseUseCase,
    DeleteWarehouseUseCase,
    WarehousePrismaRepository,
    {
      provide: WarehouseRepository,
      useExisting: WarehousePrismaRepository,
    },
  ],
})
export class WarehousesModule {}
