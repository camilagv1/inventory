import * as bcrypt from 'bcrypt';
import { Role } from '@prisma/client';
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { AuthRepository } from '../../../domain/repositories/auth.repository';

type JwtPayload = {
  sub: string;
  role: Role;
  warehouseId: string | null;
};

@Injectable()
export class LoginUseCase {
  constructor(
    private readonly authRepository: AuthRepository,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  async execute(
    email: string,
    password: string,
  ): Promise<{ accessToken: string; refreshToken: string }> {
    const user = await this.authRepository.findActiveUserByEmail(email);

    if (!user) throw new UnauthorizedException('Invalid credentials');

    const isValid = await bcrypt.compare(password, user.passwordHash);

    if (!isValid) throw new UnauthorizedException('Invalid credentials');

    const warehouseId = await this.authRepository.findWarehouseIdByUserId(
      user.id,
    );
    const payload = {
      sub: user.id,
      role: user.role,
      warehouseId,
    };

    return {
      accessToken: this.jwtService.sign(payload),
      refreshToken: this.jwtService.sign(payload, {
        secret: this.configService.getOrThrow<string>('JWT_REFRESH_SECRET'),
        expiresIn: '7d',
      }),
    };
  }

  async refresh(refreshToken: string): Promise<{ accessToken: string }> {
    let payload: JwtPayload;

    try {
      payload = await this.jwtService.verifyAsync<JwtPayload>(refreshToken, {
        secret: this.configService.getOrThrow<string>('JWT_REFRESH_SECRET'),
      });
    } catch {
      throw new UnauthorizedException('Invalid refresh token');
    }

    if (!payload?.sub || !payload?.role) {
      throw new UnauthorizedException('Invalid refresh token');
    }

    return {
      accessToken: this.jwtService.sign({
        sub: payload.sub,
        role: payload.role,
        warehouseId: payload.warehouseId ?? null,
      }),
    };
  }
}
