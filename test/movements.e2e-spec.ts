import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Role, type StockMovement } from '@prisma/client';
import { type ExecutionContext } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types';
import { JwtAuthGuard } from '../src/auth/infrastructure/guards/jwt-auth/jwt-auth.guard';
import { RolesGuard } from '../src/auth/infrastructure/guards/roles/roles.guard';
import { GlobalExceptionFilter } from '../src/shared/filters/global-exception.filter';
import {
  type AuthUser,
  CreateMovementUseCase,
} from '../src/movements/application/use-cases/create-movement.use-case';
import { FindMovementsUseCase } from '../src/movements/application/use-cases/find-movements.use-case';
import { MovementController } from '../src/movements/interface/controllers/movement.controller';
import {
  type CreateMovementData,
  MovementRepository,
  type MovementTransactionRepository,
} from '../src/movements/domain/repositories/movement.repository';

type MovementState = Omit<StockMovement, 'createdAt'> & {
  createdAt?: Date;
};

describe('Movements flow (e2e)', () => {
  let app: INestApplication<App> | undefined;
  const state: { movements: MovementState[] } = {
    movements: [
      {
        id: '550e8400-e29b-41d4-a716-446655440100',
        productId: '550e8400-e29b-41d4-a716-446655440000',
        warehouseId: '550e8400-e29b-41d4-a716-446655440001',
        userId: '550e8400-e29b-41d4-a716-446655440010',
        type: 'ENTRADA',
        quantity: 10,
        notes: 'stock inicial',
      },
    ],
  };

  class MovementRepositoryMock extends MovementRepository {
    findAll = jest.fn<Promise<StockMovement[]>, []>().mockResolvedValue([]);

    runInTransaction = <T>(
      callback: (repository: MovementTransactionRepository) => Promise<T>,
    ): Promise<T> => {
      const repository: MovementTransactionRepository = {
        getStock: (productId: string, warehouseId: string) =>
          Promise.resolve(
            state.movements
              .filter(
                (movement) =>
                  movement.productId === productId &&
                  movement.warehouseId === warehouseId,
              )
              .reduce(
                (sum, movement) =>
                  movement.type === 'ENTRADA'
                    ? sum + movement.quantity
                    : sum - movement.quantity,
                0,
              ),
          ),
        create: (data: CreateMovementData): Promise<StockMovement> => {
          const created = {
            id: '550e8400-e29b-41d4-a716-446655440101',
            createdAt: new Date(),
            ...data,
            notes: (data as { notes?: string | null }).notes ?? null,
          } as StockMovement;
          state.movements.push(created);
          return Promise.resolve(created);
        },
      };

      return callback(repository);
    };
  }

  const movementRepositoryMock = new MovementRepositoryMock();

  beforeEach(async () => {
    state.movements.splice(1);

    jest
      .spyOn(JwtAuthGuard.prototype, 'canActivate')
      .mockImplementation((context: ExecutionContext) => {
        const req = context.switchToHttp().getRequest<{ user?: AuthUser }>();
        req.user = {
          id: '550e8400-e29b-41d4-a716-446655440010',
          role: Role.OPERATOR,
          warehouseId: '550e8400-e29b-41d4-a716-446655440001',
        };
        return true;
      });

    jest
      .spyOn(RolesGuard.prototype, 'canActivate')
      .mockImplementation(() => true);

    const moduleFixture: TestingModule = await Test.createTestingModule({
      controllers: [MovementController],
      providers: [
        CreateMovementUseCase,
        FindMovementsUseCase,
        RolesGuard,
        JwtAuthGuard,
        {
          provide: MovementRepository,
          useValue: movementRepositoryMock,
        },
      ],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );
    app.useGlobalFilters(new GlobalExceptionFilter());
    await app.init();
  });

  afterEach(async () => {
    jest.restoreAllMocks();
    if (app) {
      await app.close();
    }
  });

  it('registers an output movement when stock is sufficient', async () => {
    await request(app!.getHttpServer())
      .post('/movements')
      .send({
        productId: '550e8400-e29b-41d4-a716-446655440000',
        warehouseId: '550e8400-e29b-41d4-a716-446655440001',
        type: 'SALIDA',
        quantity: 4,
        notes: 'despacho',
      })
      .expect(201);

    expect(state.movements).toHaveLength(2);
  });

  it('returns 422 when stock is insufficient for an output movement', async () => {
    const response = await request(app!.getHttpServer())
      .post('/movements')
      .send({
        productId: '550e8400-e29b-41d4-a716-446655440000',
        warehouseId: '550e8400-e29b-41d4-a716-446655440001',
        type: 'SALIDA',
        quantity: 50,
        notes: 'despacho grande',
      })
      .expect(422);

    expect((response.body as { message: string }).message).toBe(
      'Insufficient stock for the requested output movement',
    );
  });

  it('returns 422 when an operator tries to register a movement in another warehouse', async () => {
    const response = await request(app!.getHttpServer())
      .post('/movements')
      .send({
        productId: '550e8400-e29b-41d4-a716-446655440000',
        warehouseId: '550e8400-e29b-41d4-a716-446655440999',
        type: 'ENTRADA',
        quantity: 5,
        notes: 'wrong warehouse attempt',
      })
      .expect(422);

    expect((response.body as { message: string }).message).toBe(
      'OPERATOR can only register movements in assigned warehouse',
    );
  });
});
