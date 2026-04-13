import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsBoolean, IsInt, IsOptional, IsString, Min } from 'class-validator';

export class UpdateWarehouseDto {
  @ApiPropertyOptional({
    example: 'Bodega Norte',
    description: 'Nombre de la bodega',
  })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiPropertyOptional({
    example: 'Bogota - Zona Industrial',
    description: 'Ubicacion de la bodega',
  })
  @IsOptional()
  @IsString()
  location?: string;

  @ApiPropertyOptional({
    example: 5000,
    description: 'Capacidad maxima en unidades',
  })
  @IsOptional()
  @IsInt()
  @Min(0)
  capacity?: number;

  @ApiPropertyOptional({
    example: true,
    description: 'Indica si la bodega esta activa',
  })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
