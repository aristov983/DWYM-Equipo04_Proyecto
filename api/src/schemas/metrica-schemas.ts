import { Type } from "@sinclair/typebox";
import type { Static } from "@sinclair/typebox";

export const MetricaSchema = Type.Object({
	id_metrica: Type.Integer(),
	id_socio: Type.Integer(),
	id_entrenador: Type.Union([Type.Integer(), Type.Null()]), //null por si la carga el entrenador o socio
	fecha: Type.String(),
	peso_kg: Type.Union([Type.Number(), Type.Null()]),
	altura_cm: Type.Union([Type.Number(), Type.Null()]),
	observaciones: Type.Union([Type.String(), Type.Null()]),
});

export const MetricaCreateSchema = Type.Object(
	{
		//si no se manda se pone la de hoy
		fecha: Type.Optional(Type.String({ format: "date" })),
		peso_kg: Type.Optional(Type.Number({ minimum: 20, maximum: 400 })),
		altura_cm: Type.Optional(Type.Number({ minimum: 80, maximum: 260 })),
		observaciones: Type.Optional(Type.String()),
	},
	{ minProperties: 1 },
);

export type Metrica = Static<typeof MetricaSchema>;
export type MetricaCreateBody = Static<typeof MetricaCreateSchema>;