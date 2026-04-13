import { PrismaClient, Role } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await bcrypt.hash('SecurePass123', 10);

  const warehouseNorth = await prisma.warehouse.upsert({
    where: { id: '11111111-1111-4111-8111-111111111111' },
    update: {
      name: 'Bodega Norte',
      location: 'Bogota',
      capacity: 5000,
      isActive: true,
      deletedAt: null,
    },
    create: {
      id: '11111111-1111-4111-8111-111111111111',
      name: 'Bodega Norte',
      location: 'Bogota',
      capacity: 5000,
      isActive: true,
    },
  });

  await prisma.warehouse.upsert({
    where: { id: '22222222-2222-4222-8222-222222222222' },
    update: {
      name: 'Bodega Sur',
      location: 'Medellin',
      capacity: 3500,
      isActive: true,
      deletedAt: null,
    },
    create: {
      id: '22222222-2222-4222-8222-222222222222',
      name: 'Bodega Sur',
      location: 'Medellin',
      capacity: 3500,
      isActive: true,
    },
  });

  const products = [
    ['33333333-3333-4333-8333-333333333333', 'PROD001', 'Laptop 14'],
    ['44444444-4444-4444-8444-444444444444', 'PROD002', 'Monitor 24'],
    ['55555555-5555-4555-8555-555555555555', 'SKU-A1', 'Mouse Optico'],
    ['66666666-6666-4666-8666-666666666666', 'SKU-B2', 'Teclado USB'],
    ['77777777-7777-4777-8777-777777777777', 'ITEM900', 'Base Refrigerante'],
  ] as const;

  for (const [id, sku, name] of products) {
    await prisma.product.upsert({
      where: { sku },
      update: {
        id,
        name,
        description: `${name} seeded`,
        unit: 'unidad',
        minStockAlert: 5,
        deletedAt: null,
      },
      create: {
        id,
        sku,
        name,
        description: `${name} seeded`,
        unit: 'unidad',
        minStockAlert: 5,
      },
    });
  }

  await prisma.user.upsert({
    where: { email: 'admin@example.com' },
    update: {
      passwordHash,
      role: Role.ADMIN,
      warehouseId: null,
      deletedAt: null,
    },
    create: {
      id: '88888888-8888-4888-8888-888888888888',
      email: 'admin@example.com',
      passwordHash,
      role: Role.ADMIN,
    },
  });

  await prisma.user.upsert({
    where: { email: 'operator@example.com' },
    update: {
      passwordHash,
      role: Role.OPERATOR,
      warehouseId: warehouseNorth.id,
      deletedAt: null,
    },
    create: {
      id: '99999999-9999-4999-8999-999999999999',
      email: 'operator@example.com',
      passwordHash,
      role: Role.OPERATOR,
      warehouseId: warehouseNorth.id,
    },
  });
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
