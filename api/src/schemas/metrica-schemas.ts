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
},
{
	examples: [
		{
			id_metrica: 12,
			id_socio: 6,
			id_entrenador: 3,
			fecha: "2026-11-10",
			peso_kg: 78.5,
			altura_cm: 180.5,
			observaciones: "Buena progresión. Subir carga en press banca."
		},
		{
			id_metrica: 13,
			id_socio: 6,
			id_entrenador: null,
			fecha: "2026-11-12",
			peso_kg: 77.9,
			altura_cm: null,
			observaciones: null,
		}
	]
});

export const MetricaCreateSchema = Type.Object(
	{
		//si no se manda se pone la de hoy
		fecha: Type.Optional(Type.String({ format: "date" })),
		peso_kg: Type.Optional(Type.Number({ minimum: 20, maximum: 400 })),
		altura_cm: Type.Optional(Type.Number({ minimum: 80, maximum: 260 })),
		observaciones: Type.Optional(Type.String()),
	},
	{ 
		minProperties: 1,
		description: "Registrar una medición. Si ya hay una de esa fecha para el socio, se actualiza en lugar de duplicarse.",
		examples: [
			{ peso_kg: 78.4 },
			{
				fecha: "2026-11-10",
				peso_kg: 78.4,
				altura_cm: 181.5,
				observaciones: "Medición de control mensual."
			},
		]
	},
);

export type Metrica = Static<typeof MetricaSchema>;
export type MetricaCreateBody = Static<typeof MetricaCreateSchema>;