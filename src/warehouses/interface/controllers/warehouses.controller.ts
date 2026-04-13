import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiBody,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiTags,
} from '@nestjs/swagger';

import { JwtAuthGuard } from '../../../auth/infrastructure/guards/jwt-auth/jwt-auth.guard';
import { Roles } from '../../../auth/infrastructure/decorators/roles.decorator';
import { RolesGuard } from '../../../auth/infrastructure/guards/roles/roles.guard';
import { ResponseMessage } from '../../../shared/decorators/response-message.decorator';
import {
  CreateWarehouseUseCase,
  DeleteWarehouseUseCase,
  FindWarehouseByIdUseCase,
  FindWarehousesUseCase,
  UpdateWarehouseUseCase,
} from '../../application/use-cases/create-warehouses';
import { CreateWarehouseDto } from '../dtos/create-warehouse.dto';
import { UpdateWarehouseDto } from '../dtos/update-warehouse.dto';

@ApiTags('Warehouses')
@ApiBearerAuth()
@Controller('warehouses')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('ADMIN')
export class WarehouseController {
  constructor(
    private readonly createWarehouseUseCase: CreateWarehouseUseCase,
    private readonly findWarehousesUseCase: FindWarehousesUseCase,
    private readonly findWarehouseByIdUseCase: FindWarehouseByIdUseCase,
    private readonly updateWarehouseUseCase: UpdateWarehouseUseCase,
    private readonly deleteWarehouseUseCase: DeleteWarehouseUseCase,
  ) {}

  @ApiOperation({ summary: 'Lista todas las bodegas activas' })
  @ApiQuery({ name: 'page', required: false })
  @ApiQuery({ name: 'limit', required: false })
  @Get()
  @ResponseMessage('Warehouses retrieved successfully')
  getAll(@Query() query: Record<string, unknown>) {
    return this.findWarehousesUseCase.execute(query);
  }

  @ApiOperation({ summary: 'Crear una bodega' })
  @ApiBody({ type: CreateWarehouseDto })
  @Post()
  @ResponseMessage('Warehouse created successfully')
  create(@Body() dto: CreateWarehouseDto) {
    return this.createWarehouseUseCase.execute(dto);
  }

  @ApiOperation({ summary: 'Detalle de una bodega' })
  @ApiParam({ name: 'id' })
  @Get(':id')
  @ResponseMessage('Warehouse retrieved successfully')
  findOne(@Param('id', new ParseUUIDPipe({ version: '4' })) id: string) {
    return this.findWarehouseByIdUseCase.execute(id);
  }

  @ApiOperation({ summary: 'Actualizar una bodega' })
  @ApiParam({ name: 'id' })
  @Patch(':id')
  @ResponseMessage('Warehouse updated successfully')
  update(
    @Param('id', new ParseUUIDPipe({ version: '4' })) id: string,
    @Body() dto: UpdateWarehouseDto,
  ) {
    return this.updateWarehouseUseCase.execute(id, dto);
  }

  @ApiOperation({ summary: 'Eliminar una bodega con soft delete' })
  @ApiParam({ name: 'id' })
  @Delete(':id')
  @ResponseMessage('Warehouse deleted successfully')
  remove(@Param('id', new ParseUUIDPipe({ version: '4' })) id: string) {
    return this.deleteWarehouseUseCase.execute(id);
  }
}
