export type MetodoPago = 'efectivo' | 'tarjeta' | 'transferencia' | 'otro';

//en base a PagoResponseSchema
export type Pago = {
  id_pago: number;
  id_membresia: number;
  id_registrador: number | null;
  monto_pagado: number;
  fecha_pago: string;
  metodo: MetodoPago;
  comentarios: string | null;
};

//en base a PagoCreateSchema: se paga contra una membresia (id_membresia) o contra un socio
//(id_socio, se aplica a su membresia activa). Hay que mandar uno solo de los dos.
type PagoCreateBase = {
  monto_pagado: number;
  fecha_pago?: string;
  metodo?: MetodoPago;
  comentarios?: string;
};

export type PagoCreate = PagoCreateBase &
  ({ id_membresia: number; id_socio?: never } | { id_socio: number; id_membresia?: never });

//en base a PagoListadoItemSchema: un pago del listado, con el socio y el plan
export type PagoListadoItem = {
  id_pago: number;
  id_membresia: number;
  id_socio: number;
  nombre_socio: string;
  apellido_socio: string;
  plan: string;
  id_registrador: number | null;
  monto_pagado: number;
  fecha_pago: string;
  metodo: MetodoPago;
  comentarios: string | null;
};

//en base a PagoListadoSchema (GET /finanzas/pagos)
//total y monto_total son de TODOS los pagos que cumplen los filtros (no solo los de esta pagina)
export type PagoListado = {
  total: number;
  monto_total: number;
  page: number;
  limit: number;
  last_page: number;
  pagos: PagoListadoItem[];
};

//en base a PagoQuerySchema, todos opcionales
export type PagoFiltros = {
  page?: number;
  limit?: number;
  id_membresia?: number;
  id_socio?: number;
  fecha_desde?: string;
  fecha_hasta?: string;
};

//en base a PagoResumenSchema
export type PagoResumen = {
  id_pago: number;
  monto_pagado: number;
  fecha_pago: string;
  metodo: MetodoPago;
  comentarios: string | null;
};

//en base a MiEstadoCuentaSchema
export type MiEstadoCuenta = {
  id_membresia: number | null;
  plan: string | null;
  fecha_inicio: string | null;
  fecha_vencimiento: string | null;
  precio_acordado: number | null;
  total_pagado: number;
  saldo_pendiente: number | null;
  situacion: 'Al dia' | 'Moroso' | 'Sin membresia';
  pagos: PagoResumen[];
};
