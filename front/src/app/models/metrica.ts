//igual a MetricaSchema en metrica-schemas.ts
export type Metrica = {
  id_metrica: number;
  id_socio: number;
  id_entrenador: number | null;
  fecha: string;
  peso_kg: number | null;
  altura_cm: number | null;
  observaciones: string | null;
};

//igual a MetricaCreateSchema
export type MetricaCreate = {
  fecha?: string;
  peso_kg?: number;
  altura_cm?: number;
  observaciones?: string;
};