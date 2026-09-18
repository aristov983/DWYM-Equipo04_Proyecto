import {
  Type,
  type FastifyPluginAsyncTypebox,
} from "@fastify/type-provider-typebox";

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
  fastify.post(
    "/planes/:id_socio",
    {
      schema: {
        summary: "Asociar un plan de pagos a un socio.",
        description:
          "Permite asociar un plan de pagos a un socio según id. Requiere ser administrador.",
        tags: ["Planes"],
        params: Type.Object({
          id_socio: Type.Integer({ description: "ID del socio" }),
        }),
        body: Type.Object({
          id_plan: Type.Integer({ description: "ID del plan a contratar" }),
        }),
        response: {
          200: Type.Object({ message: Type.String() }),
        },
        security: [{ bearerAuth: [] }],
      },
      onRequest: [fastify.checkIsAdmin],
    },
    async (request, reply) => {
      await planRepository.asociate(
        request.params.id_socio,
        request.body.id_plan,
      );

      return reply.status(200).send({ message: "Ok" });
    },
  );
};

export default finanzasRoutes;
