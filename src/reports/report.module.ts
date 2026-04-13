import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { AlertsUseCase } from './application/use-cases/alerts.use-case';
import { MovementsByProductUseCase } from './application/use-cases/movements-by-product.use-case';
import { StockByWarehouseUseCase } from './application/use-cases/stock-by-warehouse.use-case';
import { ReportsRepository } from './domain/repositories/reports.repository';
import { PrismaReportsRepository } from './infrastructure/prisma/reports.repository';
import { ReportsController } from './interface/controllers/reports.controller';

@Module({
  imports: [AuthModule],
  controllers: [ReportsController],
  providers: [
    StockByWarehouseUseCase,
    MovementsByProductUseCase,
    AlertsUseCase,
    PrismaReportsRepository,
    {
      provide: ReportsRepository,
      useExisting: PrismaReportsRepository,
    },
  ],
})
export class ReportsModule {}
