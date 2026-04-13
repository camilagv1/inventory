import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsString } from 'class-validator';

export class LoginDto {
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
  password!: string;
}

export class RefreshTokenDto {
  @ApiProperty({
    description: 'Refresh token vigente',
  })
  @IsString()
  refreshToken!: string;
}
