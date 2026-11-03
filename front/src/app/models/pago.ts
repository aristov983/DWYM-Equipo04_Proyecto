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

//en base a PagoCreateSchema
export type PagoCreate = {
  id_membresia: number;
  monto_pagado: number;
  fecha_pago?: string;
  metodo?: MetodoPago;
  comentarios?: string;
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