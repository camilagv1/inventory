import * as bcrypt from 'bcrypt';
import { Role } from '@prisma/client';
import { UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import {
  AuthRepository,
  AuthUserRecord,
} from '../../../domain/repositories/auth.repository';
import { LoginUseCase } from './login.use-case';

jest.mock('bcrypt', () => ({
  compare: jest.fn(),
  hash: jest.fn(),
}));

class AuthRepositoryMock extends AuthRepository {
  findActiveUserByEmail = jest.fn<Promise<AuthUserRecord | null>, [string]>();
  findWarehouseIdByUserId = jest.fn<Promise<string | null>, [string]>();
}

describe('LoginUseCase', () => {
  const user: AuthUserRecord = {
    id: '550e8400-e29b-41d4-a716-446655440000',
    email: 'admin@example.com',
    passwordHash: 'hashed-password',
    role: Role.ADMIN,
    warehouseId: null,
  };

  let authRepository: AuthRepositoryMock;
  let jwtService: jest.Mocked<Pick<JwtService, 'sign' | 'verifyAsync'>>;
  let configService: jest.Mocked<Pick<ConfigService, 'getOrThrow'>>;
  let useCase: LoginUseCase;

  beforeEach(() => {
    authRepository = new AuthRepositoryMock();
    jwtService = {
      sign: jest.fn(),
      verifyAsync: jest.fn(),
    };
    configService = {
      getOrThrow: jest.fn().mockReturnValue('refresh-secret'),
    };

    useCase = new LoginUseCase(
      authRepository,
      jwtService as JwtService,
      configService as ConfigService,
    );
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('returns access and refresh tokens for valid credentials', async () => {
    authRepository.findActiveUserByEmail.mockResolvedValue(user);
    authRepository.findWarehouseIdByUserId.mockResolvedValue(null);
    (bcrypt.compare as jest.Mock).mockResolvedValue(true);
    jwtService.sign
      .mockReturnValueOnce('access-token')
      .mockReturnValueOnce('refresh-token');

    const result = await useCase.execute('admin@example.com', 'SecurePass123');

    expect(result).toEqual({
      accessToken: 'access-token',
      refreshToken: 'refresh-token',
    });
    expect(jwtService.sign).toHaveBeenNthCalledWith(1, {
      sub: user.id,
      role: user.role,
      warehouseId: null,
    });
    expect(jwtService.sign).toHaveBeenNthCalledWith(
      2,
      {
        sub: user.id,
        role: user.role,
        warehouseId: null,
      },
      {
        secret: 'refresh-secret',
        expiresIn: '7d',
      },
    );
  });

  it('rejects invalid credentials when the user does not exist', async () => {
    authRepository.findActiveUserByEmail.mockResolvedValue(null);

    await expect(
      useCase.execute('missing@example.com', 'SecurePass123'),
    ).rejects.toBeInstanceOf(UnauthorizedException);
  });

  it('rejects invalid credentials when the password does not match', async () => {
    authRepository.findActiveUserByEmail.mockResolvedValue(user);
    (bcrypt.compare as jest.Mock).mockResolvedValue(false);

    await expect(
      useCase.execute('admin@example.com', 'wrong-password'),
    ).rejects.toBeInstanceOf(UnauthorizedException);
  });

  it('refreshes the access token when the refresh token is valid', async () => {
    jwtService.verifyAsync.mockResolvedValue({
      sub: user.id,
      role: user.role,
      warehouseId: user.warehouseId,
    });
    jwtService.sign.mockReturnValue('new-access-token');

    const result = await useCase.refresh('valid-refresh-token');

    expect(result).toEqual({ accessToken: 'new-access-token' });
    expect(jwtService.sign).toHaveBeenCalledWith({
      sub: user.id,
      role: user.role,
      warehouseId: null,
    });
  });

  it('rejects refresh when token verification fails', async () => {
    jwtService.verifyAsync.mockRejectedValue(new Error('invalid'));

    await expect(useCase.refresh('bad-token')).rejects.toBeInstanceOf(
      UnauthorizedException,
    );
  });

  it('rejects refresh when the payload is incomplete', async () => {
    jwtService.verifyAsync.mockResolvedValue({
      sub: '',
      role: user.role,
      warehouseId: null,
    });

    await expect(useCase.refresh('bad-payload')).rejects.toBeInstanceOf(
      UnauthorizedException,
    );
  });
});
