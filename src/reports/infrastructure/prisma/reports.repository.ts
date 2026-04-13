import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../database/prisma.service';
import {
  PaginationQuery,
  MovementFilters,
  ReportsRepository,
} from '../../domain/repositories/reports.repository';

@Injectable()
export class PrismaReportsRepository implements ReportsRepository {
  constructor(private readonly prisma: PrismaService) {}

  async getStockByWarehouse(
    warehouseId: string,
    pagination: PaginationQuery = {},
  ) {
    const [products, grouped] = await Promise.all([
      this.prisma.product.findMany({
        where: { deletedAt: null },
        select: {
          id: true,
          sku: true,
          name: true,
          unit: true,
          minStockAlert: true,
        },
      }),
      this.prisma.stockMovement.groupBy({
        by: ['productId', 'type'],
        where: { warehouseId },
        _sum: { quantity: true },
      }),
    ]);

    const stockByProduct = new Map<string, number>();

    for (const row of grouped) {
      const current = stockByProduct.get(row.productId) ?? 0;
      const delta = row._sum.quantity ?? 0;
      stockByProduct.set(
        row.productId,
        row.type === 'ENTRADA' ? current + delta : current - delta,
      );
    }

    const page = pagination.page && pagination.page > 0 ? pagination.page : 1;
    const limit =
      pagination.limit && pagination.limit > 0 ? pagination.limit : 20;
    const items = products.map((product) => ({
      productId: product.id,
      sku: product.sku,
      name: product.name,
      unit: product.unit,
      minStockAlert: product.minStockAlert,
      stock: stockByProduct.get(product.id) ?? 0,
    }));

    return items.slice((page - 1) * limit, page * limit);
  }

  async getMovementsByProduct(productId: string, filters: MovementFilters) {
    const page = filters.page && filters.page > 0 ? filters.page : 1;
    const limit = filters.limit && filters.limit > 0 ? filters.limit : 20;
    const skip = (page - 1) * limit;

    const createdAt: { gte?: Date; lte?: Date } | undefined =
      filters.startDate || filters.endDate
        ? { gte: filters.startDate, lte: filters.endDate }
        : undefined;

    return this.prisma.stockMovement.findMany({
      where: {
        productId,
        warehouseId: filters.warehouseId,
        type: filters.type,
        createdAt,
      },
      orderBy: { createdAt: 'desc' },
      skip,
      take: limit,
    });
  }

  async getLowStockProducts(
    pagination: PaginationQuery = {},
    warehouseId?: string,
  ) {
    const [products, warehouses, grouped] = await Promise.all([
      this.prisma.product.findMany({
        where: { deletedAt: null },
        select: { id: true, sku: true, name: true, minStockAlert: true },
      }),
      this.prisma.warehouse.findMany({
        where: { deletedAt: null, isActive: true, id: warehouseId },
        select: { id: true, name: true },
      }),
      this.prisma.stockMovement.groupBy({
        by: ['warehouseId', 'productId', 'type'],
        where: { warehouseId },
        _sum: { quantity: true },
      }),
    ]);

    const stockByWarehouseProduct = new Map<string, number>();

    for (const row of grouped) {
      const key = `${row.warehouseId}:${row.productId}`;
      const current = stockByWarehouseProduct.get(key) ?? 0;
      const delta = row._sum.quantity ?? 0;
      stockByWarehouseProduct.set(
        key,
        row.type === 'ENTRADA' ? current + delta : current - delta,
      );
    }

    const alerts: Array<{
      warehouseId: string;
      warehouseName: string;
      productId: string;
      sku: string;
      name: string;
      stock: number;
      minStockAlert: number;
    }> = [];

    for (const warehouse of warehouses) {
      for (const product of products) {
        const key = `${warehouse.id}:${product.id}`;
        const stock = stockByWarehouseProduct.get(key) ?? 0;
        if (stock < product.minStockAlert) {
          alerts.push({
            warehouseId: warehouse.id,
            warehouseName: warehouse.name,
            productId: product.id,
            sku: product.sku,
            name: product.name,
            stock,
            minStockAlert: product.minStockAlert,
          });
        }
      }
    }

    const page = pagination.page && pagination.page > 0 ? pagination.page : 1;
    const limit =
      pagination.limit && pagination.limit > 0 ? pagination.limit : 20;

    return alerts.slice((page - 1) * limit, page * limit);
  }
}
