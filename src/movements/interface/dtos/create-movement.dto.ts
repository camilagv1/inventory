import { MovementType } from '@prisma/client';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  IsUUID,
  Min,
} from 'class-validator';

export class CreateMovementDto {
  @ApiProperty({
    example: '550e8400-e29b-41d4-a716-446655440000',
    description: 'ID del producto',
  })
  @IsString()
  @IsUUID('4')
  productId!: string;

  @ApiProperty({
    example: '550e8400-e29b-41d4-a716-446655440001',
    description: 'ID de la bodega',
  })
  @IsString()
  @IsUUID('4')
  warehouseId!: string;

  @ApiProperty({
    example: MovementType.ENTRADA,
    enum: MovementType,
    description: 'Tipo de movimiento',
  })
  @IsEnum(MovementType)
  type!: MovementType;

  @ApiProperty({
    example: 25,
    description: 'Cantidad del movimiento',
  })
  @IsInt()
  @Min(1)
  quantity!: number;

  @ApiPropertyOptional({
    example: 'Ingreso por compra a proveedor',
    description: 'Observaciones del movimiento',
  })
  @IsOptional()
  @IsString()
  notes?: string;
}
