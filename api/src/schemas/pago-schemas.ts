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
export const PagoQuerySchema = Type.Object(
  {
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
  },
  {
    examples: [
      { page: 1, limit: 10 },
      {
        page: 1,
        limit: 20,
        id_socio: 10,
        fecha_desde: "2026-10-01",
        fecha_hasta: "2026-10-31",
      },
    ],
  },
);

export const PagoResponseSchema = Type.Object(
  {
    id_pago: Type.Integer(),
    id_membresia: Type.Integer(),
    id_registrador: Type.Union([Type.Integer(), Type.Null()]),
    monto_pagado: Type.Number(),
    fecha_pago: Type.String(),
    metodo: MetodoPago,
    comentarios: Type.Union([Type.String(), Type.Null()]),
  },
  {
    examples: [
      {
        id_pago: 58,
        id_membresia: 4,
        id_registrador: 2,
        monto_pagado: 1800,
        fecha_pago: "2026-11-03",
        metodo: "efectivo",
        comentarios: "Pago de la cuota mensual",
      },
    ],
  },
);

// Un pago del listado, con los datos del socio dueño de la membresía.
export const PagoListadoItemSchema = Type.Object(
  {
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
  },
  {
    examples: [
      {
        id_pago: 58,
        id_membresia: 4,
        id_socio: 10,
        nombre_socio: "Lucía",
        apellido_socio: "Fernández",
        plan: "Mensual full",
        id_registrador: 2,
        monto_pagado: 1800,
        fecha_pago: "2026-11-03",
        metodo: "efectivo",
        comentarios: null,
      },
    ],
  },
);

// Respuesta de GET /pagos. `total` y `monto_total` son de TODOS los pagos que
// cumplen los filtros (no solo los de esta página).
export const PagoListadoSchema = Type.Object(
  {
    total: Type.Integer(),
    monto_total: Type.Number(),
    page: Type.Integer(),
    limit: Type.Integer(),
    last_page: Type.Integer(),
    pagos: Type.Array(PagoListadoItemSchema),
  },
  {
    examples: [
      {
        total: 42,
        monto_total: 68400,
        page: 1,
        limit: 10,
        last_page: 5,
        pagos: [
          {
            id_pago: 58,
            id_membresia: 4,
            id_socio: 10,
            nombre_socio: "Lucía",
            apellido_socio: "Fernández",
            plan: "Mensual full",
            id_registrador: 2,
            monto_pagado: 1800,
            fecha_pago: "2026-11-03",
            metodo: "efectivo",
            comentarios: null,
          },
        ],
      },
    ],
  },
);

export const PagoResumenSchema = Type.Object(
  {
    id_pago: Type.Integer(),
    monto_pagado: Type.Number(),
    fecha_pago: Type.String(),
    metodo: Type.String(),
    comentarios: Type.Union([Type.String(), Type.Null()]),
  },
  {
    examples: [
      {
        id_pago: 58,
        monto_pagado: 1800,
        fecha_pago: "2026-11-03",
        metodo: "efectivo",
        comentarios: null,
      },
    ],
  },
);

export const MiEstadoCuentaSchema = Type.Object(
  {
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
  },
  {
    examples: [
      {
        id_membresia: 4,
        plan: "Mensual full",
        fecha_inicio: "2026-11-01",
        fecha_vencimiento: "2026-11-30",
        precio_acordado: 1800,
        total_pagado: 1800,
        saldo_pendiente: 0,
        situacion: "Al dia",
        pagos: [
          {
            id_pago: 58,
            monto_pagado: 1800,
            fecha_pago: "2026-11-03",
            metodo: "efectivo",
            comentarios: null,
          },
        ],
      },
      {
        id_membresia: null,
        plan: null,
        fecha_inicio: null,
        fecha_vencimiento: null,
        precio_acordado: null,
        total_pagado: 0,
        saldo_pendiente: null,
        situacion: "Sin membresia",
        pagos: [],
      },
    ],
  },
);

export type PagoCreateBody = Static<typeof PagoCreateSchema>;
export type PagoQuery = Static<typeof PagoQuerySchema>;
export type PagoListado = Static<typeof PagoListadoSchema>;
export type Pago = Static<typeof PagoResponseSchema>;
