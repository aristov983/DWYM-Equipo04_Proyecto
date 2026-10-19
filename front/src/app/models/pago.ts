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