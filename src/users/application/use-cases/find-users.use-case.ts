import { Injectable } from '@nestjs/common';
import { UserRepository } from '../../domain/repositories/user.repository';
import type { FindUsersQuery } from '../../domain/repositories/user.repository';

@Injectable()
export class FindUsersUseCase {
  constructor(private repo: UserRepository) {}

  execute(input: unknown) {
    return this.repo.findAll(this.toQuery(input));
  }

  private toQuery(input: unknown): FindUsersQuery {
    if (!input || typeof input !== 'object') return {};
    const record = input as Record<string, unknown>;

    const page = this.parsePositiveInt(record.page);
    const limit = this.parsePositiveInt(record.limit);

    return { page, limit };
  }

  private parsePositiveInt(value: unknown): number | undefined {
    if (typeof value !== 'string' && typeof value !== 'number')
      return undefined;
    const parsed =
      typeof value === 'number' ? value : Number.parseInt(value, 10);
    if (!Number.isFinite(parsed) || parsed <= 0) return undefined;
    return Math.floor(parsed);
  }
}
