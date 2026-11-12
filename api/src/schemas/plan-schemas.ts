import { Type } from "@sinclair/typebox";
import type { Static } from "@sinclair/typebox";

export const PlanCreateSchema = Type.Object({
  nombre: Type.String({
    minLength: 1,
    maxLength: 60,
  }),

  descripcion: Type.Optional(Type.String()),

  precio: Type.Number({
    minimum: 0,
  }),

  dias_duracion: Type.Integer({
    minimum: 1,
  }),

  activo: Type.Optional(Type.Boolean()),
},
{
  description: "Crear un plan de membresía.",
  examples:[
    {
      nombre: "Plan mensual",
      descripcion: "Acceso libre a sala de musculación y clases grupales.",
      precio: 1500,
      dias_duracion: 30,
      activo: true,
    },
    {
      nombre: "Pase Trimestral",
      descripcion: "Tres meses con un 15% de descuento sobre el mensual.",
      precio: 3825,
      dias_duracion: 90,
    },
  ],
});

export const PlanPatchSchema = Type.Object({
  nombre: Type.Optional(Type.String({ minLength: 1, maxLength: 60 })),
  descripcion: Type.Optional(Type.String()),
  precio: Type.Optional(
    Type.Number({
      minimum: 0,
    }),
  ),
  dias_duracion: Type.Optional(
    Type.Integer({
      minimum: 1,
    }),
  ),
  activo: Type.Optional(Type.Boolean()),
},
{
  minProperties: 1, //evitamos mandar patch vacio
  description: "Actualizar un plan.",
  examples: [
    {
      precio: 1700
    },
    {
      activo: false
    },
    {
      nombre: "Plan Mensual Verano",
      precio: 1350,
      descripcion: "Promoción de enero y febrero"
    }
  ]
});

export const PlanResponseSchema = Type.Object({
  id_plan: Type.Integer(),

  nombre: Type.String(),

  descripcion: Type.Union([Type.String(), Type.Null()]),

  precio: Type.Number(),

  dias_duracion: Type.Integer(),

  activo: Type.Boolean(),
},{
  examples: [
    {
      id_plan: 1,
      nombre: "Plan Mensual",
      descripcion: "Acceso libre a sala de musculación",
      precio: 1500,
      dias_duracion: 30,
      activo: true,
    }
  ],
});

export type PlanCreateBody = Static<typeof PlanCreateSchema>;
export type Plan = Static<typeof PlanResponseSchema>;
export type PlanPatch = Static<typeof PlanPatchSchema>;
