import { Role } from '@prisma/client';
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy, type StrategyOptions } from 'passport-jwt';

type JwtPayload = {
  sub: string;
  role: Role;
  warehouseId: string | null;
};

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(configService: ConfigService) {
    const options: StrategyOptions = {
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      secretOrKey: configService.getOrThrow<string>('JWT_SECRET'),
    };

    super(options);
  }

  validate(payload: JwtPayload): {
    id: string;
    role: Role;
    warehouseId: string | null;
  } {
    return {
      id: payload.sub,
      role: payload.role,
      warehouseId: payload.warehouseId ?? null,
    };
  }
}
