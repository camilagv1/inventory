import { MovementType, StockMovement } from '@prisma/client';

export type MovementFilters = {
  warehouseId?: string;
  type?: MovementType;
  startDate?: Date;
  endDate?: Date;
  page?: number;
  limit?: number;
};

export type PaginationQuery = {
  page?: number;
  limit?: number;
};

export type StockByWarehouseItem = {
  productId: string;
  sku: string;
  name: string;
  unit: string;
  minStockAlert: number;
  stock: number;
};

export type LowStockAlert = {
  warehouseId: string;
  warehouseName: string;
  productId: string;
  sku: string;
  name: string;
  stock: number;
  minStockAlert: number;
};

export abstract class ReportsRepository {
  abstract getStockByWarehouse(
    warehouseId: string,
    pagination?: PaginationQuery,
  ): Promise<StockByWarehouseItem[]>;
  abstract getMovementsByProduct(
    productId: string,
    filters: MovementFilters,
  ): Promise<StockMovement[]>;
  abstract getLowStockProducts(
    pagination?: PaginationQuery,
    warehouseId?: string,
  ): Promise<LowStockAlert[]>;
}
