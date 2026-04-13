import { Quantity } from './value-objects/quantity.vo';

export class StockMovement {
  constructor(
    public productId: string,
    public warehouseId: string,
    public type: 'ENTRADA' | 'SALIDA',
    public quantity: Quantity,
    public userId: string,
  ) {}
}
