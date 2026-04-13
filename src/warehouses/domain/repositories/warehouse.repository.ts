import { Warehouse } from '../entities/warehouse.entity';

export type CreateWarehouseData = {
  name: string;
  location: string;
  capacity: number;
  isActive?: boolean;
};

export type UpdateWarehouseData = Partial<CreateWarehouseData>;

export type FindWarehousesQuery = {
  page?: number;
  limit?: number;
};

export abstract class WarehouseRepository {
  abstract create(data: CreateWarehouseData): Promise<Warehouse>;
  abstract findAll(query?: FindWarehousesQuery): Promise<Warehouse[]>;
  abstract findById(id: string): Promise<Warehouse | null>;
  abstract update(id: string, data: UpdateWarehouseData): Promise<Warehouse>;
  abstract softDelete(id: string): Promise<void>;
}
