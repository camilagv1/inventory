import {
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiTags,
} from '@nestjs/swagger';
import type { Request } from 'express';

import { JwtAuthGuard } from '../../../auth/infrastructure/guards/jwt-auth/jwt-auth.guard';
import { Roles } from '../../../auth/infrastructure/decorators/roles.decorator';
import { RolesGuard } from '../../../auth/infrastructure/guards/roles/roles.guard';
import { ResponseMessage } from '../../../shared/decorators/response-message.decorator';
import { AlertsUseCase } from '../../application/use-cases/alerts.use-case';
import { MovementsByProductUseCase } from '../../application/use-cases/movements-by-product.use-case';
import { StockByWarehouseUseCase } from '../../application/use-cases/stock-by-warehouse.use-case';

type ReportActor = {
  id: string;
  role: 'ADMIN' | 'OPERATOR';
  warehouseId: string | null;
};

@ApiTags('Reportes')
@ApiBearerAuth()
@Controller('reports')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('ADMIN')
export class ReportsController {
  constructor(
    private readonly stockUseCase: StockByWarehouseUseCase,
    private readonly movementsUseCase: MovementsByProductUseCase,
    private readonly alertsUseCase: AlertsUseCase,
  ) {}

  @ApiOperation({ summary: 'Obtener el stock de una bodega especifica' })
  @ApiParam({ name: 'warehouseId', description: 'ID de la bodega' })
  @ApiQuery({ name: 'page', required: false })
  @ApiQuery({ name: 'limit', required: false })
  @Get('stock/:warehouseId')
  @Roles('ADMIN', 'OPERATOR')
  @ResponseMessage('Warehouse stock retrieved successfully')
  getStock(
    @Param('warehouseId', new ParseUUIDPipe({ version: '4' })) id: string,
    @Query() query: Record<string, unknown>,
    @Req() req: Request & { user: ReportActor },
  ) {
    return this.stockUseCase.execute(id, query, req.user);
  }

  @ApiOperation({
    summary: 'Obtener movimientos de un producto con filtros opcionales',
  })
  @ApiParam({ name: 'productId', description: 'ID del producto' })
  @ApiQuery({ name: 'warehouseId', required: false })
  @ApiQuery({ name: 'type', required: false, description: 'ENTRADA o SALIDA' })
  @ApiQuery({ name: 'startDate', required: false })
  @ApiQuery({ name: 'endDate', required: false })
  @ApiQuery({ name: 'page', required: false })
  @ApiQuery({ name: 'limit', required: false })
  @Get('movements/:productId')
  @Roles('ADMIN', 'OPERATOR')
  @ResponseMessage('Product movement history retrieved successfully')
  getMovements(
    @Param('productId', new ParseUUIDPipe({ version: '4' })) id: string,
    @Query() query: Record<string, unknown>,
    @Req() req: Request & { user: ReportActor },
  ) {
    return this.movementsUseCase.execute(id, query, req.user);
  }

  @ApiOperation({
    summary: 'Obtener productos con stock por debajo del minimo permitido',
  })
  @ApiQuery({ name: 'page', required: false })
  @ApiQuery({ name: 'limit', required: false })
  @Get('alerts')
  @Roles('ADMIN', 'OPERATOR')
  @ResponseMessage('Low stock alerts retrieved successfully')
  getAlerts(
    @Query() query: Record<string, unknown>,
    @Req() req: Request & { user: ReportActor },
  ) {
    return this.alertsUseCase.execute(query, req.user);
  }
}
