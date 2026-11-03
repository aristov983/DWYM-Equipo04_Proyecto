import { Type } from "@sinclair/typebox";
import type { Static } from "@sinclair/typebox";

const MetodoPago = Type.Union([
  Type.Literal("efectivo"),
  Type.Literal("tarjeta"),
  Type.Literal("transferencia"),
  Type.Literal("otro"),
]);

export const PagoCreateSchema = Type.Object({
  id_membresia: Type.Integer(),
  monto_pagado: Type.Number({
    exclusiveMinimum: 0,
  }),
  fecha_pago: Type.Optional(Type.String({ format: "date" })),
  metodo: Type.Optional(MetodoPago),
  comentarios: Type.Optional(Type.String()),
});

export const PagoResponseSchema = Type.Object({
  id_pago: Type.Integer(),
  id_membresia: Type.Integer(),
  id_registrador: Type.Union([Type.Integer(), Type.Null()]),
  monto_pagado: Type.Number(),
  fecha_pago: Type.String(),
  metodo: MetodoPago,
  comentarios: Type.Union([Type.String(), Type.Null()]),
});

export const PagoResumenSchema = Type.Object({
  id_pago: Type.Integer(),
  monto_pagado: Type.Number(),
  fecha_pago: Type.String(),
  metodo: Type.String(),
  comentarios: Type.Union([Type.String(), Type.Null()]),
});

export const MiEstadoCuentaSchema = Type.Object({
  id_membresia: Type.Union([Type.Integer(), Type.Null()]),
  plan: Type.Union([Type.String(), Type.Null()]),
  fecha_inicio: Type.Union([Type.String(), Type.Null()]),
  fecha_vencimiento: Type.Union([Type.String(), Type.Null()]),
  precio_acordado: Type.Union([Type.Number(), Type.Null()]),
  total_pagado: Type.Number(),
  saldo_pendiente: Type.Union([Type.Number(), Type.Null()]),
  situacion: Type.Union([
    Type.Literal("Al dia"),
    Type.Literal("Moroso"),
    Type.Literal("Sin membresia"),
  ]),
  pagos: Type.Array(PagoResumenSchema),
});

export type PagoCreateBody = Static<typeof PagoCreateSchema>;
export type Pago = Static<typeof PagoResponseSchema>;
