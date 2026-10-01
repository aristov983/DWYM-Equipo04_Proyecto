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

export type PagoCreateBody = Static<typeof PagoCreateSchema>;
export type Pago = Static<typeof PagoResponseSchema>;