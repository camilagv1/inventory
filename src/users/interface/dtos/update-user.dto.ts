import { ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsEmail,
  IsEnum,
  IsOptional,
  IsString,
  IsUUID,
  MinLength,
} from 'class-validator';

export class UpdateUserDto {
  @ApiPropertyOptional({
    example: 'operator@example.com',
    description: 'Correo del usuario',
  })
  @IsOptional()
  @IsEmail()
  email?: string;

  @ApiPropertyOptional({
    example: 'NewSecurePass123',
    description: 'Nueva contrasena en texto plano',
  })
  @IsOptional()
  @IsString()
  @MinLength(6)
  password?: string;

  @ApiPropertyOptional({
    example: 'OPERATOR',
    enum: ['ADMIN', 'OPERATOR'],
    description: 'Rol del usuario',
  })
  @IsOptional()
  @IsEnum(['ADMIN', 'OPERATOR'])
  role?: 'ADMIN' | 'OPERATOR';

  @ApiPropertyOptional({
    example: '550e8400-e29b-41d4-a716-446655440000',
    description: 'Bodega asignada al operador',
  })
  @IsOptional()
  @IsUUID('4')
  warehouseId?: string | null;
}
