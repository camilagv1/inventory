import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../database/prisma.service';
import {
  CreateProductData,
  FindProductsQuery,
  ProductRepository,
  UpdateProductData,
} from '../../domain/repositories/product.repository';
import { Product } from '../../domain/entities/product.entity';

@Injectable()
export class ProductPrismaRepository implements ProductRepository {
  constructor(private readonly prisma: PrismaService) {}

  async create(data: CreateProductData): Promise<Product> {
    const created = await this.prisma.$transaction((tx) =>
      tx.product.create({ data }),
    );
    return new Product(
      created.id,
      created.sku,
      created.name,
      created.description ?? null,
      created.unit,
      created.minStockAlert,
    );
  }

  async findAll(query?: FindProductsQuery): Promise<Product[]> {
    const page = query?.page && query.page > 0 ? query.page : 1;
    const limit = query?.limit && query.limit > 0 ? query.limit : 10;

    const products = await this.prisma.product.findMany({
      where: { deletedAt: null },
      orderBy: { name: 'asc' },
      skip: (page - 1) * limit,
      take: limit,
    });

    return products.map(
      (product) =>
        new Product(
          product.id,
          product.sku,
          product.name,
          product.description ?? null,
          product.unit,
          product.minStockAlert,
        ),
    );
  }

  async findById(id: string): Promise<Product | null> {
    const product = await this.prisma.product.findFirst({
      where: { id, deletedAt: null },
    });

    if (!product) return null;

    return new Product(
      product.id,
      product.sku,
      product.name,
      product.description ?? null,
      product.unit,
      product.minStockAlert,
    );
  }

  async update(id: string, data: UpdateProductData): Promise<Product> {
    const updated = await this.prisma.$transaction((tx) =>
      tx.product.update({
        where: { id },
        data,
      }),
    );

    return new Product(
      updated.id,
      updated.sku,
      updated.name,
      updated.description ?? null,
      updated.unit,
      updated.minStockAlert,
    );
  }

  async softDelete(id: string): Promise<void> {
    await this.prisma.product.update({
      where: { id },
      data: { deletedAt: new Date() },
    });
  }

  async hasMovements(productId: string): Promise<boolean> {
    const count = await this.prisma.stockMovement.count({
      where: { productId },
    });
    return count > 0;
  }
}
