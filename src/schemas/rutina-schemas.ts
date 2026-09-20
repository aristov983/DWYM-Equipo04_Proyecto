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

export const EjercicioDelDiaSchema = Type.Object({
	id_asignacion: Type.Integer(),

	id_rutina: Type.Integer(),

	rutina: Type.String(),

	dia_semana: Type.Integer(),

	orden: Type.Integer(),

	id_ejercicio: Type.String(),

	ejercicio: Type.String(),

	parte_cuerpo: Type.String(),

	equipamiento: Type.String(),

	gif_url: Type.Union([Type.String(), Type.Null()]),

	series: Type.Integer(),

	repeticiones: Type.String(),

	descanso_segundos: Type.Union([Type.Integer(), Type.Null()]),

	observaciones: Type.Union([Type.String(), Type.Null()]),
});

export type RutinaDetalleCreateBody = Static<typeof RutinaDetalleCreateSchema>;
export type RutinaCreateBody = Static<typeof RutinaCreateSchema>;
export type EjercicioDelDia = Static<typeof EjercicioDelDiaSchema>;