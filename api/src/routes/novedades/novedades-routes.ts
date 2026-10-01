import {
  Type,
  type FastifyPluginAsyncTypebox,
} from "@fastify/type-provider-typebox";
import { NovedadBodySchema } from "../../schemas/novedad-schemas.ts";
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
        response: { 200: Type.Array(NovedadBodySchema) },
      },
    },
    async (request, reply) => {
      const novedades = await novedadRepository.getActivas();

      reply.status(200).send(novedades);
    },
  );
};

export default novedadesRoutes;
