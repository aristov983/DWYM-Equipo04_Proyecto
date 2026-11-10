//en base a PlanResponseSchema
export type Plan = {
  id_plan: number;
  nombre: string;
  descripcion: string | null;
  precio: number;
  dias_duracion: number;
  activo: boolean;
};

//en base a PlanCreateSchema
export type PlanCreate = {
  nombre: string;
  descripcion: string;
  precio: number;
  dias_duracion: number;
  activo: boolean;
};

export type PlanEditar = {
  nombre?: string;
  descripcion?: string;
  precio?: number;
  dias_duracion?: number;
  activo?: boolean;
};
