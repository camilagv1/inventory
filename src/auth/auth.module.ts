import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { LoginUseCase } from './application/use-cases/login/login.use-case';
import { AuthRepository } from './domain/repositories/auth.repository';
import { JwtAuthGuard } from './infrastructure/guards/jwt-auth/jwt-auth.guard';
import { RolesGuard } from './infrastructure/guards/roles/roles.guard';
import { AuthPrismaRepository } from './infrastructure/prisma/auth.prisma.repository';
import { JwtStrategy } from './infrastructure/strategies/jwt.strategy/jwt.strategy';
import { AuthController } from './interface/controllers/auth.controller';

@Module({
  imports: [
    ConfigModule,
    PassportModule.register({ defaultStrategy: 'jwt' }),
    JwtModule.registerAsync({
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        secret: configService.getOrThrow<string>('JWT_SECRET'),
        signOptions: { expiresIn: '15m' },
      }),
    }),
  ],
  controllers: [AuthController],
  providers: [
    LoginUseCase,
    JwtStrategy,
    RolesGuard,
    JwtAuthGuard,
    AuthPrismaRepository,
    {
      provide: AuthRepository,
      useExisting: AuthPrismaRepository,
    },
  ],
  exports: [PassportModule, JwtModule, RolesGuard, JwtAuthGuard],
})
export class AuthModule {}
