import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsBoolean, IsInt, IsOptional, IsString, Min } from 'class-validator';

export class CreateWarehouseDto {
  @ApiProperty({
    example: 'Bodega Norte',
    description: 'Nombre de la bodega',
  })
  @IsString()
  name!: string;

  @ApiProperty({
    example: 'Bogota - Zona Industrial',
    description: 'Ubicacion de la bodega',
  })
  @IsString()
  location!: string;

  @ApiProperty({
    example: 5000,
    description: 'Capacidad maxima en unidades',
  })
  @IsInt()
  @Min(0)
  capacity!: number;

  @ApiPropertyOptional({
    example: true,
    description: 'Indica si la bodega esta activa',
  })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
