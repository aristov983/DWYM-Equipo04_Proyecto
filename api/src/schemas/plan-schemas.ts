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
});

export const PlanResponseSchema = Type.Object({
  id_plan: Type.Integer(),

  nombre: Type.String(),

  descripcion: Type.Union([Type.String(), Type.Null()]),

  precio: Type.Number(),

  dias_duracion: Type.Integer(),

  activo: Type.Boolean(),
});

export type PlanCreateBody = Static<typeof PlanCreateSchema>;
export type Plan = Static<typeof PlanResponseSchema>;
export type PlanPatch = Static<typeof PlanPatchSchema>;
