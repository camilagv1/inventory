import { Role } from '@prisma/client';
import { Injectable, UnprocessableEntityException } from '@nestjs/common';
import { MovementRepository } from '../../domain/repositories/movement.repository';
import { StockMovement } from '../../domain/stock-movement.entity';
import { Quantity } from '../../domain/value-objects/quantity.vo';

export type CreateMovementInput = {
  productId: string;
  warehouseId: string;
  type: 'ENTRADA' | 'SALIDA';
  quantity: number;
  notes?: string;
};

export type AuthUser = {
  id: string;
  role: Role;
  warehouseId: string | null;
};

@Injectable()
export class CreateMovementUseCase {
  constructor(private readonly movementRepository: MovementRepository) {}

  async execute(data: CreateMovementInput, actor: AuthUser) {
    const { productId, warehouseId, type, notes } = data;
    const quantity = this.toQuantity(data.quantity);

    if (
      actor.role === Role.OPERATOR &&
      (!actor.warehouseId || actor.warehouseId !== warehouseId)
    ) {
      throw new UnprocessableEntityException(
        'OPERATOR can only register movements in assigned warehouse',
      );
    }

    return this.movementRepository.runInTransaction(async (repository) => {
      const stock = await repository.getStock(productId, warehouseId);

      if (type === 'SALIDA' && stock < quantity.getValue()) {
        throw new UnprocessableEntityException(
          'Insufficient stock for the requested output movement',
        );
      }

      const movement = new StockMovement(
        productId,
        warehouseId,
        type,
        quantity,
        actor.id,
      );

      const quantityValue = quantity.getValue();
      return repository.create({
        productId: movement.productId,
        warehouseId: movement.warehouseId,
        userId: movement.userId,
        type: movement.type,
        quantity: quantityValue,
        notes: typeof notes === 'string' && notes.trim() ? notes.trim() : null,
      });
    });
  }

  private toQuantity(value: number): Quantity {
    try {
      return new Quantity(value);
    } catch {
      throw new UnprocessableEntityException('Invalid quantity');
    }
  }
}
