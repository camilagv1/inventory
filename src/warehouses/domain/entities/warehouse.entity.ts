export class Warehouse {
  constructor(
    public readonly id: string,
    public name: string,
    public location: string,
    public deletedAt: Date | null,
  ) {}
}
