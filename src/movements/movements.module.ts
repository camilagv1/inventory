import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { CreateMovementUseCase } from './application/use-cases/create-movement.use-case';
import { FindMovementsUseCase } from './application/use-cases/find-movements.use-case';
import { MovementRepository } from './domain/repositories/movement.repository';
import { MovementPrismaRepository } from './infrastructure/prisma/movement.prisma.repository';
import { MovementController } from './interface/controllers/movement.controller';

@Module({
  imports: [AuthModule],
  controllers: [MovementController],
  providers: [
    CreateMovementUseCase,
    FindMovementsUseCase,
    {
      provide: MovementRepository,
      useClass: MovementPrismaRepository,
    },
  ],
})
export class MovementsModule {}
