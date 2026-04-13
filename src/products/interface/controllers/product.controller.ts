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
import { RolesGuard } from '../../../auth/infrastructure/guards/roles/roles.guard';
import { Roles } from '../../../auth/infrastructure/decorators/roles.decorator';
import { ResponseMessage } from '../../../shared/decorators/response-message.decorator';
import { CreateProductUseCase } from '../../application/use-cases/create-product.use-case';
import { DeleteProductUseCase } from '../../application/use-cases/delete-product.use-case';
import { FindProductByIdUseCase } from '../../application/use-cases/find-product-by-id.use-case';
import { FindProductsUseCase } from '../../application/use-cases/find-products.use-case';
import { UpdateProductUseCase } from '../../application/use-cases/update-product.use-case';
import { Product } from '../../domain/entities/product.entity';
import { CreateProductDto } from '../dtos/create-product.dto';
import { UpdateProductDto } from '../dtos/update-product.dto';

@ApiTags('Products')
@ApiBearerAuth()
@Controller('products')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('ADMIN')
export class ProductController {
  constructor(
    private readonly createProduct: CreateProductUseCase,
    private readonly findProducts: FindProductsUseCase,
    private readonly findProductById: FindProductByIdUseCase,
    private readonly updateProduct: UpdateProductUseCase,
    private readonly deleteProduct: DeleteProductUseCase,
  ) {}

  @ApiOperation({ summary: 'Lista productos con paginacion' })
  @ApiQuery({ name: 'page', required: false })
  @ApiQuery({ name: 'limit', required: false })
  @Get()
  @Roles('ADMIN', 'OPERATOR')
  @ResponseMessage('Products retrieved successfully')
  findAll(@Query() query: Record<string, unknown>): Promise<Product[]> {
    return this.findProducts.execute(query);
  }

  @ApiOperation({ summary: 'Crear un producto' })
  @ApiBody({ type: CreateProductDto })
  @Post()
  @ResponseMessage('Product created successfully')
  create(@Body() dto: CreateProductDto): Promise<Product> {
    return this.createProduct.execute(dto);
  }

  @ApiOperation({ summary: 'Detalle de un producto' })
  @ApiParam({ name: 'id' })
  @Get(':id')
  @Roles('ADMIN', 'OPERATOR')
  @ResponseMessage('Product retrieved successfully')
  findOne(
    @Param('id', new ParseUUIDPipe({ version: '4' })) id: string,
  ): Promise<Product | null> {
    return this.findProductById.execute(id);
  }

  @ApiOperation({ summary: 'Actualizar un producto' })
  @ApiParam({ name: 'id' })
  @ApiBody({ type: UpdateProductDto })
  @Patch(':id')
  @ResponseMessage('Product updated successfully')
  update(
    @Param('id', new ParseUUIDPipe({ version: '4' })) id: string,
    @Body() dto: UpdateProductDto,
  ): Promise<Product> {
    return this.updateProduct.execute(id, dto);
  }

  @ApiOperation({ summary: 'Eliminar producto si no tiene movimientos' })
  @ApiParam({ name: 'id' })
  @Delete(':id')
  @ResponseMessage('Product deleted successfully')
  remove(
    @Param('id', new ParseUUIDPipe({ version: '4' })) id: string,
  ): Promise<void> {
    return this.deleteProduct.execute(id);
  }
}
