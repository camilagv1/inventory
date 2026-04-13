import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { CreateProductUseCase } from './application/use-cases/create-product.use-case';
import { DeleteProductUseCase } from './application/use-cases/delete-product.use-case';
import { FindProductByIdUseCase } from './application/use-cases/find-product-by-id.use-case';
import { FindProductsUseCase } from './application/use-cases/find-products.use-case';
import { UpdateProductUseCase } from './application/use-cases/update-product.use-case';
import { ProductRepository } from './domain/repositories/product.repository';
import { ProductPrismaRepository } from './infrastructure/prisma/product.prisma.repository';
import { ProductController } from './interface/controllers/product.controller';

@Module({
  imports: [AuthModule],
  controllers: [ProductController],
  providers: [
    CreateProductUseCase,
    UpdateProductUseCase,
    DeleteProductUseCase,
    FindProductsUseCase,
    FindProductByIdUseCase,
    {
      provide: ProductRepository,
      useClass: ProductPrismaRepository,
    },
  ],
})
export class ProductsModule {}
