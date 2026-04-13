import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsInt, IsOptional, IsString, Min } from 'class-validator';

export class CreateProductDto {
  @ApiProperty({
    example: 'SKU-A1',
    description: 'SKU unico del producto',
  })
  @IsString()
  sku!: string;

  @ApiProperty({
    example: 'Teclado mecanico',
    description: 'Nombre del producto',
  })
  @IsString()
  name!: string;

  @ApiPropertyOptional({
    example: 'Teclado mecanico para oficina',
    description: 'Descripcion del producto',
  })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({
    example: 'unidad',
    description: 'Unidad de medida',
  })
  @IsString()
  unit!: string;

  @ApiProperty({
    example: 10,
    description: 'Stock minimo para disparar alertas',
  })
  @IsInt()
  @Min(0)
  minStockAlert!: number;
}
