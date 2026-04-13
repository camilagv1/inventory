import {
  Body,
  Controller,
  Get,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiBody,
  ApiOperation,
  ApiQuery,
  ApiTags,
} from '@nestjs/swagger';
import type { Request } from 'express';

import type { AuthUser } from '../../application/use-cases/create-movement.use-case';
import { CreateMovementUseCase } from '../../application/use-cases/create-movement.use-case';
import { FindMovementsUseCase } from '../../application/use-cases/find-movements.use-case';
import { CreateMovementDto } from '../dtos/create-movement.dto';
import { JwtAuthGuard } from '../../../auth/infrastructure/guards/jwt-auth/jwt-auth.guard';
import { Roles } from '../../../auth/infrastructure/decorators/roles.decorator';
import { RolesGuard } from '../../../auth/infrastructure/guards/roles/roles.guard';
import { ResponseMessage } from '../../../shared/decorators/response-message.decorator';

@ApiTags('Movements')
@ApiBearerAuth()
@Controller('movements')
@UseGuards(JwtAuthGuard, RolesGuard)
export class MovementController {
  constructor(
    private readonly createMovement: CreateMovementUseCase,
    private readonly findMovements: FindMovementsUseCase,
  ) {}

  @ApiOperation({ summary: 'Registrar un movimiento de inventario' })
  @ApiBody({
    type: CreateMovementDto,
    description: 'Datos necesarios para crear un movimiento',
  })
  @Post()
  @Roles('ADMIN', 'OPERATOR')
  @ResponseMessage('Movement created successfully')
  create(
    @Body() dto: CreateMovementDto,
    @Req() req: Request & { user: AuthUser },
  ) {
    return this.createMovement.execute(dto, req.user);
  }

  @ApiOperation({ summary: 'Listar movimientos con filtros y paginacion' })
  @ApiQuery({ name: 'productId', required: false })
  @ApiQuery({ name: 'warehouseId', required: false })
  @ApiQuery({ name: 'type', required: false, description: 'ENTRADA o SALIDA' })
  @ApiQuery({ name: 'page', required: false })
  @ApiQuery({ name: 'limit', required: false })
  @Get()
  @Roles('ADMIN')
  @ResponseMessage('Movements retrieved successfully')
  findAll(@Query() query: Record<string, string>) {
    return this.findMovements.execute(query);
  }
}
