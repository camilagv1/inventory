import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsEmail,
  IsEnum,
  IsOptional,
  IsString,
  IsUUID,
  MinLength,
} from 'class-validator';

export class CreateUserDto {
  @ApiProperty({
    example: 'admin@example.com',
    description: 'Correo del usuario',
  })
  @IsEmail()
  email!: string;

  @ApiProperty({
    example: 'SecurePass123',
    description: 'Contrasena en texto plano',
  })
  @IsString()
  @MinLength(6)
  password!: string;

  @ApiProperty({
    example: 'ADMIN',
    enum: ['ADMIN', 'OPERATOR'],
    description: 'Rol del usuario',
  })
  @IsEnum(['ADMIN', 'OPERATOR'])
  role!: 'ADMIN' | 'OPERATOR';

  @ApiPropertyOptional({
    example: '550e8400-e29b-41d4-a716-446655440000',
    description: 'Bodega asignada cuando el rol es OPERATOR',
  })
  @IsOptional()
  @IsUUID('4')
  warehouseId?: string;
}
