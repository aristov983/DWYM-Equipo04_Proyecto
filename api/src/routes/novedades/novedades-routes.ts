import {
  Type,
  type FastifyPluginAsyncTypebox,
} from "@fastify/type-provider-typebox";
import {
  NovedadAdminSchema,
  NovedadPublicSchema,
} from "../../schemas/novedad-schemas.ts";
import { novedadRepository } from "../../repositories/novedad.repository.ts";

const novedadesRoutes: FastifyPluginAsyncTypebox = async (
  fastify,
  opts,
): Promise<void> => {
  fastify.get(
    "/",
    {
      schema: {
        summary: "Obtener novedades",
        description: "Obtener novedades publicadas, no requiere autenticación.",
        tags: ["Novedades"],
        response: { 200: Type.Array(NovedadPublicSchema) },
      },
    },
    async (request, reply) => {
      const novedades = await novedadRepository.getActivas();

      reply.status(200).send(novedades);
    },
  );
  fastify.get(
    "/todas",
    {
      schema: {
        summary: "Obtener todas las novedades (Admin)",
        description:
          "Obtener absolutamente todas las novedades, incluidos borradores. Requiere rol Admin.",
        tags: ["Novedades"],
        response: { 200: Type.Array(NovedadAdminSchema) },
        security: [{ bearerAuth: [] }],
      },
      onRequest: [fastify.authenticate, fastify.checkAdmin],
    },
    async (request, reply) => {
      const novedades = await novedadRepository.getTodas();

      reply.status(200).send(novedades);
    },
  );
};

export default novedadesRoutes;
