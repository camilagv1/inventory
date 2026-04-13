import { Product } from '../entities/product.entity';

export type CreateProductData = {
  sku: string;
  name: string;
  description?: string | null;
  unit: string;
  minStockAlert: number;
};

export type UpdateProductData = Partial<CreateProductData>;

export type FindProductsQuery = {
  page?: number;
  limit?: number;
};

export abstract class ProductRepository {
  abstract create(data: CreateProductData): Promise<Product>;
  abstract findAll(query?: FindProductsQuery): Promise<Product[]>;
  abstract findById(id: string): Promise<Product | null>;
  abstract update(id: string, data: UpdateProductData): Promise<Product>;
  abstract softDelete(id: string): Promise<void>;
  abstract hasMovements(productId: string): Promise<boolean>;
}
