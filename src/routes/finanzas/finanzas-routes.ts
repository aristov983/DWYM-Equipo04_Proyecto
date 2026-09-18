import { type FastifyPluginAsyncTypebox } from "@fastify/type-provider-typebox";

import {
	PlanCreateSchema,
	PlanResponseSchema,
} from "../../schemas/plan-schemas.ts";

import { planRepository } from "../../repositories/plan.repository.ts";

const finanzasRoutes: FastifyPluginAsyncTypebox = async (
	fastify,
	opts,
): Promise<void> => {
	fastify.post(
		"/planes",
		{
			schema: {
				summary: "Crear un plan",
				description:
					"Permite a un administrador crear un plan de membresía o una opción comercial.",
				tags: ["Planes"],
				body: PlanCreateSchema,
				response: {
					201: PlanResponseSchema,
				},
				security: [{ bearerAuth: [] }],
			},

			onRequest: [fastify.checkIsAdmin],
		},

		async (request, reply) => {
			const plan = await planRepository.create(request.body);

			return reply.status(201).send(plan);
		},
	);
};

export default finanzasRoutes;
