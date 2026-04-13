import * as bcrypt from 'bcrypt';
import {
  NotFoundException,
  UnprocessableEntityException,
} from '@nestjs/common';
import { User } from '../../domain/entities/user.entity';
import {
  CreateUserData,
  FindUsersQuery,
  UpdateUserData,
  UserRepository,
} from '../../domain/repositories/user.repository';
import { CreateUserUseCase } from './create-user.use-case';
import { DeleteUserUseCase } from './delete-user.use-case';
import { FindUserByIdUseCase } from './find-user-by-id.use-case';
import { FindUsersUseCase } from './find-users.use-case';
import { UpdateUserUseCase } from './update-user.use-case';

jest.mock('bcrypt', () => ({
  compare: jest.fn(),
  hash: jest.fn(),
}));

class UserRepositoryMock extends UserRepository {
  create = jest.fn<Promise<User>, [CreateUserData]>();
  findAll = jest.fn<Promise<User[]>, [FindUsersQuery]>();
  findById = jest.fn<Promise<User | null>, [string]>();
  update = jest.fn<Promise<User>, [string, UpdateUserData]>();
  softDelete = jest.fn<Promise<void>, [string]>();
}

describe('User use cases', () => {
  let repository: UserRepositoryMock;

  beforeEach(() => {
    repository = new UserRepositoryMock();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('requires a warehouse when creating an operator', async () => {
    const useCase = new CreateUserUseCase(repository);

    await expect(
      useCase.execute({
        email: 'operator@example.com',
        password: 'SecurePass123',
        role: 'OPERATOR',
      }),
    ).rejects.toBeInstanceOf(UnprocessableEntityException);
  });

  it('hashes the password before creating a user', async () => {
    (bcrypt.hash as jest.Mock).mockResolvedValue('hashed-password');
    repository.create.mockResolvedValue(
      new User(
        '550e8400-e29b-41d4-a716-446655440000',
        'operator@example.com',
        'OPERATOR',
        'warehouse-id',
        null,
      ),
    );

    const useCase = new CreateUserUseCase(repository);

    await useCase.execute({
      email: 'operator@example.com',
      password: 'SecurePass123',
      role: 'OPERATOR',
      warehouseId: 'warehouse-id',
    });

    expect(repository.create).toHaveBeenCalledWith({
      email: 'operator@example.com',
      passwordHash: 'hashed-password',
      role: 'OPERATOR',
      warehouseId: 'warehouse-id',
    });
  });

  it('throws when updating a user that does not exist', async () => {
    repository.findById.mockResolvedValue(null);
    const useCase = new UpdateUserUseCase(repository);

    await expect(useCase.execute('missing-user', {})).rejects.toBeInstanceOf(
      UnprocessableEntityException,
    );
  });

  it('updates and clears the warehouse when the user becomes admin', async () => {
    (bcrypt.hash as jest.Mock).mockResolvedValue('new-hash');
    repository.findById.mockResolvedValue(
      new User(
        '550e8400-e29b-41d4-a716-446655440000',
        'operator@example.com',
        'OPERATOR',
        'warehouse-id',
        null,
      ),
    );
    repository.update.mockResolvedValue(
      new User(
        '550e8400-e29b-41d4-a716-446655440000',
        'operator@example.com',
        'ADMIN',
        null,
        null,
      ),
    );

    const useCase = new UpdateUserUseCase(repository);

    await useCase.execute('user-id', {
      password: 'NewSecurePass123',
      role: 'ADMIN',
      warehouseId: null,
    });

    expect(repository.update).toHaveBeenCalledWith('user-id', {
      email: undefined,
      role: 'ADMIN',
      passwordHash: 'new-hash',
      warehouseId: null,
    });
  });

  it('requires a warehouse when updating an operator without assignment', async () => {
    repository.findById.mockResolvedValue(
      new User(
        '550e8400-e29b-41d4-a716-446655440000',
        'operator@example.com',
        'OPERATOR',
        null,
        null,
      ),
    );

    const useCase = new UpdateUserUseCase(repository);

    await expect(
      useCase.execute('user-id', { role: 'OPERATOR' }),
    ).rejects.toBeInstanceOf(UnprocessableEntityException);
  });

  it('parses pagination for the user list', async () => {
    repository.findAll.mockResolvedValue([]);
    const useCase = new FindUsersUseCase(repository);

    await useCase.execute({ page: '2', limit: '5' });

    expect(repository.findAll).toHaveBeenCalledWith({ page: 2, limit: 5 });
  });

  it('returns a user by id and throws when missing', async () => {
    const existing = new User(
      '550e8400-e29b-41d4-a716-446655440000',
      'admin@example.com',
      'ADMIN',
      null,
      null,
    );
    repository.findById
      .mockResolvedValueOnce(existing)
      .mockResolvedValueOnce(null);

    const useCase = new FindUserByIdUseCase(repository);

    await expect(useCase.execute(existing.id)).resolves.toBe(existing);
    await expect(useCase.execute('missing-user')).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });

  it('soft deletes a user', async () => {
    repository.softDelete.mockResolvedValue(undefined);
    const useCase = new DeleteUserUseCase(repository);

    await useCase.execute('user-id');

    expect(repository.softDelete).toHaveBeenCalledWith('user-id');
  });
});
