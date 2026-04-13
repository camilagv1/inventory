export class Product {
  constructor(
    public id: string,
    public sku: string,
    public name: string,
    public description: string | null,
    public unit: string,
    public minStockAlert: number,
  ) {}
}
