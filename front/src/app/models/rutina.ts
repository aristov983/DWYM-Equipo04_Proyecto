//en base a EjercicioResumenSchema
export type Ejercicio = {
  id_ejercicio: string;
  nombre: string;
  parte_cuerpo: string;
  musculo_objetivo: string;
  equipamiento: string;
  gif_url: string | null;
};

//igual a EjercicioDelDiaSchema que esta en rutina-schemas.ts
export type EjercicioDelDia = {
  id_asignacion: number;
  id_rutina: number;
  rutina: string;
  dia_semana: number;
  orden: number;
  id_ejercicio: string;
  ejercicio: string;
  parte_cuerpo: string;
  equipamiento: string;
  gif_url: string | null;
  series: number;
  repeticiones: string;
  descanso_segundos: number | null;
  observaciones: string | null;
};

//igual a RutinaDetalleCreateSchema
export type RutinaDetalleCreate = {
  id_ejercicio: string;
  dia_semana: number;
  orden: number;
  series: number;
  repeticiones: string;
  descanso_segundos?: number;
  observaciones?: string;
};

//igual a RutinaCreateSchema
export type RutinaCreate = {
  nombre: string;
  descripcion?: string;
  detalles: RutinaDetalleCreate[];
};