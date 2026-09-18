import {
	Type,
	type FastifyPluginAsyncTypebox,
} from "@fastify/type-provider-typebox";

import { RutinaCreateSchema } from "../../schemas/rutina-schemas.ts";
import { rutinaRepository } from "../../repositories/rutina.repository.ts";

const rutinasRoutes: FastifyPluginAsyncTypebox = async (
	fastify,
	opts,
): Promise<void> => {
	// CREAR PLANTILLA DE RUTINA
	fastify.post(
		"/rutinas",
		{
			schema: {
				summary: "Crear plantilla de rutina",
				description:
					"Permite a un entrenador crear una plantilla de rutina diaria o semanal.",
				tags: ["Rutinas"],
				body: RutinaCreateSchema,
				response: {
					201: Type.Object({
						id_rutina: Type.Integer(),
						id_entrenador: Type.Integer(),
						nombre: Type.String(),
						descripcion: Type.Union([Type.String(), Type.Null()]),
						es_plantilla: Type.Boolean(),
						fecha_creacion: Type.String(),
					}),
				},
				security: [{ bearerAuth: [] }],
			},

			onRequest: [fastify.isTrainerOrAdmin],
		},

		async (request, reply) => {
			const rutina = await rutinaRepository.create(
				request.user.id_usuario,
				request.body,
			);

			return reply.status(201).send(rutina);
		},
	);
};

export default rutinasRoutes;
