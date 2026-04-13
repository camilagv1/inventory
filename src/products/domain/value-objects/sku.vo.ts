import { DomainException } from '../../../shared/exceptions/domain.exception';

export class SKU {
  constructor(private readonly value: string) {
    if (!/^[A-Z0-9-]{4,20}$/.test(value)) {
      throw new DomainException(
        'Invalid SKU format. Use 4 to 20 uppercase letters, numbers, or hyphens.',
      );
    }
  }

  getValue() {
    return this.value;
  }
}
