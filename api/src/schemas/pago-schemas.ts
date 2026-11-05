import { Type } from "@sinclair/typebox";
import type { Static } from "@sinclair/typebox";

const MetodoPago = Type.Union([
  Type.Literal("efectivo"),
  Type.Literal("tarjeta"),
  Type.Literal("transferencia"),
  Type.Literal("otro"),
]);

// Se registra contra una membresía (id_membresia) o contra un socio (id_socio).
// Hay que mandar exactamente uno de los dos: esa regla se valida en la ruta.
// Con id_socio se usa la membresía activa del socio.
export const PagoCreateSchema = Type.Object(
  {
    id_membresia: Type.Optional(
      Type.Integer({
        description: "ID de la membresía a la que se aplica el pago.",
      }),
    ),
    id_socio: Type.Optional(
      Type.Integer({
        description:
          "ID del socio. Se aplica a su membresía activa (debe tener una).",
      }),
    ),
    monto_pagado: Type.Number({
      exclusiveMinimum: 0,
    }),
    fecha_pago: Type.Optional(Type.String({ format: "date" })),
    metodo: Type.Optional(MetodoPago),
    comentarios: Type.Optional(Type.String()),
  },
  {
    // Sin fecha_pago a propósito: si no se manda, la base usa la fecha de hoy.
    // (Swagger autocompleta las fechas con el día en UTC, que de noche en
    // Uruguay ya es "mañana" y la base rechaza fechas futuras.)
    examples: [
      {
        id_socio: 10,
        monto_pagado: 1800,
        metodo: "efectivo",
        comentarios: "Pago de la cuota mensual",
      },
      {
        id_membresia: 4,
        monto_pagado: 900,
        metodo: "transferencia",
      },
    ],
  },
);

// Query de GET /pagos: paginación + filtros.
export const PagoQuerySchema = Type.Object({
  page: Type.Integer({
    minimum: 1,
    default: 1,
    description: "Número de página que quiero obtener.",
  }),
  limit: Type.Integer({
    minimum: 1,
    maximum: 100,
    default: 10,
    description: "Cantidad de pagos por página (máximo 100).",
  }),
  id_membresia: Type.Optional(
    Type.Integer({
      description: "Filtra por ID de membresía (plan contratado).",
    }),
  ),
  id_socio: Type.Optional(
    Type.Integer({ description: "Filtra por ID del socio." }),
  ),
  fecha_desde: Type.Optional(
    Type.String({
      format: "date",
      description: "Pagos desde esta fecha (YYYY-MM-DD), inclusive.",
    }),
  ),
  fecha_hasta: Type.Optional(
    Type.String({
      format: "date",
      description: "Pagos hasta esta fecha (YYYY-MM-DD), inclusive.",
    }),
  ),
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

// Un pago del listado, con los datos del socio dueño de la membresía.
export const PagoListadoItemSchema = Type.Object({
  id_pago: Type.Integer(),
  id_membresia: Type.Integer(),
  id_socio: Type.Integer(),
  nombre_socio: Type.String(),
  apellido_socio: Type.String(),
  plan: Type.String(),
  id_registrador: Type.Union([Type.Integer(), Type.Null()]),
  monto_pagado: Type.Number(),
  fecha_pago: Type.String(),
  metodo: MetodoPago,
  comentarios: Type.Union([Type.String(), Type.Null()]),
});

// Respuesta de GET /pagos. `total` y `monto_total` son de TODOS los pagos que
// cumplen los filtros (no solo los de esta página).
export const PagoListadoSchema = Type.Object({
  total: Type.Integer(),
  monto_total: Type.Number(),
  page: Type.Integer(),
  limit: Type.Integer(),
  last_page: Type.Integer(),
  pagos: Type.Array(PagoListadoItemSchema),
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
export type PagoQuery = Static<typeof PagoQuerySchema>;
export type PagoListado = Static<typeof PagoListadoSchema>;
export type Pago = Static<typeof PagoResponseSchema>;
