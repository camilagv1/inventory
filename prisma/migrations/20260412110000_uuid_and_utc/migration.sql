CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TEMP TABLE "_user_uuid_map" AS
SELECT
  "id" AS old_id,
  gen_random_uuid()::text AS new_id
FROM "User"
WHERE "id" !~* '^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$';

UPDATE "StockMovement" sm
SET "userId" = map.new_id
FROM "_user_uuid_map" map
WHERE sm."userId" = map.old_id;

UPDATE "User" u
SET "id" = map.new_id
FROM "_user_uuid_map" map
WHERE u."id" = map.old_id;

UPDATE "User"
SET "warehouseId" = NULL
WHERE "warehouseId" IS NOT NULL
  AND "warehouseId" !~* '^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$';

ALTER TABLE "StockMovement" DROP CONSTRAINT IF EXISTS "StockMovement_productId_fkey";
ALTER TABLE "StockMovement" DROP CONSTRAINT IF EXISTS "StockMovement_warehouseId_fkey";
ALTER TABLE "StockMovement" DROP CONSTRAINT IF EXISTS "StockMovement_userId_fkey";
ALTER TABLE "User" DROP CONSTRAINT IF EXISTS "User_warehouseId_fkey";

ALTER TABLE "Warehouse"
  ALTER COLUMN "id" TYPE UUID USING "id"::uuid,
  ALTER COLUMN "deletedAt" TYPE TIMESTAMPTZ(3) USING "deletedAt" AT TIME ZONE 'UTC';

ALTER TABLE "Product"
  ALTER COLUMN "id" TYPE UUID USING "id"::uuid,
  ALTER COLUMN "deletedAt" TYPE TIMESTAMPTZ(3) USING "deletedAt" AT TIME ZONE 'UTC';

ALTER TABLE "User"
  ALTER COLUMN "id" TYPE UUID USING "id"::uuid,
  ALTER COLUMN "warehouseId" TYPE UUID USING NULLIF("warehouseId", '')::uuid,
  ALTER COLUMN "createdAt" TYPE TIMESTAMPTZ(3) USING "createdAt" AT TIME ZONE 'UTC',
  ALTER COLUMN "deletedAt" TYPE TIMESTAMPTZ(3) USING "deletedAt" AT TIME ZONE 'UTC';

ALTER TABLE "StockMovement"
  ALTER COLUMN "id" TYPE UUID USING "id"::uuid,
  ALTER COLUMN "productId" TYPE UUID USING "productId"::uuid,
  ALTER COLUMN "warehouseId" TYPE UUID USING "warehouseId"::uuid,
  ALTER COLUMN "userId" TYPE UUID USING "userId"::uuid,
  ALTER COLUMN "createdAt" TYPE TIMESTAMPTZ(3) USING "createdAt" AT TIME ZONE 'UTC';

ALTER TABLE "User"
  ADD CONSTRAINT "User_warehouseId_fkey"
  FOREIGN KEY ("warehouseId") REFERENCES "Warehouse"("id")
  ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "StockMovement"
  ADD CONSTRAINT "StockMovement_productId_fkey"
  FOREIGN KEY ("productId") REFERENCES "Product"("id")
  ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "StockMovement"
  ADD CONSTRAINT "StockMovement_warehouseId_fkey"
  FOREIGN KEY ("warehouseId") REFERENCES "Warehouse"("id")
  ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "StockMovement"
  ADD CONSTRAINT "StockMovement_userId_fkey"
  FOREIGN KEY ("userId") REFERENCES "User"("id")
  ON DELETE RESTRICT ON UPDATE CASCADE;
