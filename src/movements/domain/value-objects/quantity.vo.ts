import { DomainException } from '../../../shared/exceptions/domain.exception';

export class Quantity {
  constructor(private readonly value: number) {
    if (!Number.isInteger(value) || value <= 0) {
      throw new DomainException(
        'Invalid quantity. Use a positive integer value.',
      );
    }
  }

  getValue(): number {
    return this.value;
  }
}
