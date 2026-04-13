# Inventory System

## Descripcion
API de inventario construida con NestJS 10, Prisma y PostgreSQL. El sistema permite gestionar bodegas, productos, usuarios, movimientos y reportes de stock.

## Instrucciones

### Requisitos
- Docker Desktop

### Pasos
1. Clonar el repositorio:

```bash
git clone <URL_DEL_REPO>
cd inventory-system
```

2. Crear el archivo `.env`:

En Windows:

```bash
copy .env.example .env
```

3. Levantar el proyecto:

```bash
docker compose up --build
```

4. Abrir la documentacion:

```text
http://localhost:3000/docs
```

### Servicios
- API: `http://localhost:3000`
- Swagger: `http://localhost:3000/docs`
- PostgreSQL: `localhost:5432`

### Credenciales iniciales
- `admin@example.com / SecurePass123`
- `operator@example.com / SecurePass123`

### Si quieres reiniciar limpio

```bash
docker compose down -v
docker compose build --no-cache
docker compose up
npx prisma studio  
```

## Decisiones de diseño
- El proyecto esta organizado por modulos y capas: `domain`, `application`, `infrastructure` e `interface`.
- El stock se calcula a partir del historial de movimientos y no desde un campo separado.
- Las operaciones criticas usan transacciones Prisma para mantener consistencia.
- Se usan value objects en reglas de dominio como `SKU` y `Quantity`.

## Justificacion de índices
Los indices definidos en `prisma/schema.prisma` responden a las consultas mas frecuentes del sistema, especialmente autenticacion, filtros administrativos, historicos y reportes.

### User
- `@@index([warehouseId])`
  Mejora consultas de usuarios asignados a una bodega y soporta la administracion de operadores por bodega.

- `@@index([role])`
  Ayuda en filtros y listados administrativos cuando se separan `ADMIN` y `OPERATOR`.

### Warehouse
- `@@index([isActive])`
  Optimiza el listado de bodegas activas, que es el caso de uso mas comun en operacion.

### Product
- `@@index([sku])`
  Acelera validaciones y busquedas por SKU, que es la clave funcional del producto.

### StockMovement
- `@@index([productId])`
  Mejora el historico de movimientos por producto.

- `@@index([warehouseId])`
  Ayuda a consultas y filtros por bodega.

- `@@index([userId])`
  Facilita auditoria y trazabilidad de quien registro cada movimiento.

- `@@index([type])`
  Optimiza filtros por tipo de movimiento (`ENTRADA` o `SALIDA`).

- `@@index([createdAt])`
  Mejora filtros por rango de fechas en historicos y reportes.

- `@@index([warehouseId, productId])`
  Es el indice mas importante para el reporte de stock por bodega, porque el sistema calcula existencias a partir del historial de movimientos de un producto dentro de una bodega especifica.

- `@@index([warehouseId, createdAt])`
  Ayuda a reportes operativos por bodega y ventana de tiempo.

### Criterio general
Se priorizaron los campos que participan en:
- autenticacion
- filtros administrativos
- reportes de stock
- historico de movimientos
- trazabilidad por usuario y fecha


## Supuestos
- Se asume que el `ADMIN` puede asignar, modificar o remover la bodega asociada a un `OPERATOR` como parte de la gestión de usuarios. A diferencia del `OPERATOR`, el `ADMIN` no requiere una bodega asociada, ya que su rol tiene alcance global sobre el sistema.
- Se asume que los reportes de stock y alertas se calculan sobre todos los movimientos registrados, ya que el sistema no contempla anulación o cancelación de movimientos.
- Se asume que el `seed` tiene como objetivo dejar el entorno listo para pruebas funcionales rápidas en Swagger.
- Se asume que la capacidad máxima de la bodega no bloquea movimientos, ya que el enunciado no exige validación contra capacidad ocupada.
- Se asume que los rangos de fecha en reportes usan UTC, alineado con el manejo global de fechas definido para el proyecto.

## Limitaciones
- La paginacion usa `page` y `limit`, pero no devuelve metadatos avanzados.
- El seed cubre un escenario minimo de prueba.
- El proyecto esta pensado como prueba tecnica y aun puede crecer en observabilidad y cobertura.
