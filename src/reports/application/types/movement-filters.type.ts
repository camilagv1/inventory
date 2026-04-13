export type MovementFilters = {
  warehouseId?: string;
  type?: 'ENTRADA' | 'SALIDA';
  startDate?: Date;
  endDate?: Date;
  page?: number;
  limit?: number;
};
