import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsInt, IsOptional, IsString, Min } from 'class-validator';

export class UpdateProductDto {
  @ApiPropertyOptional({ example: 'SKU-A1', description: 'SKU del producto' })
  @IsOptional()
  @IsString()
  sku?: string;

  @ApiPropertyOptional({
    example: 'Mouse ergonomico',
    description: 'Nombre del producto',
  })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiPropertyOptional({
    example: 'Mouse inalambrico de oficina',
    description: 'Descripcion del producto',
  })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({ example: 'unidad', description: 'Unidad de medida' })
  @IsOptional()
  @IsString()
  unit?: string;

  @ApiPropertyOptional({
    example: 5,
    description: 'Stock minimo para alertas',
  })
  @IsOptional()
  @IsInt()
  @Min(0)
  minStockAlert?: number;
}
