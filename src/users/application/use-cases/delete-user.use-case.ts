import { Injectable } from '@nestjs/common';
import { UserRepository } from '../../domain/repositories/user.repository';

@Injectable()
export class DeleteUserUseCase {
  constructor(private repo: UserRepository) {}

  execute(id: string) {
    return this.repo.softDelete(id);
  }
}
