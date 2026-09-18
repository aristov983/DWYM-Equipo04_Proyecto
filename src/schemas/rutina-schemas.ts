import { Type } from "@sinclair/typebox";
import type { Static } from "@sinclair/typebox";

export const RutinaDetalleCreateSchema = Type.Object({
	id_ejercicio: Type.String({ minLength: 4, maxLength: 4 }),

	dia_semana: Type.Integer({ minimum: 1, maximum: 7 }),

	orden: Type.Integer({ minimum: 1 }),

	series: Type.Integer({ minimum: 1 }),

	repeticiones: Type.String({ minLength: 1, maxLength: 20 }),

	descanso_segundos: Type.Optional(Type.Integer({ minimum: 0 })),

	observaciones: Type.Optional(Type.String()),
});

export const RutinaCreateSchema = Type.Object({
	nombre: Type.String({ minLength: 1, maxLength: 100 }),

	descripcion: Type.Optional(Type.String()),

	detalles: Type.Array(RutinaDetalleCreateSchema, { minItems: 1 }),
});

export type RutinaDetalleCreateBody = Static<typeof RutinaDetalleCreateSchema>;
export type RutinaCreateBody = Static<typeof RutinaCreateSchema>;
