import {
  Type,
  type FastifyPluginAsyncTypebox,
} from "@fastify/type-provider-typebox";
import {
  EjercicioQuerySchema,
  EjercicioResumenSchema,
} from "../../schemas/ejercicio-schemas.ts";
import { ejercicioRepository } from "../../repositories/ejercicios.repository.ts";

const ejerciciosRoutes: FastifyPluginAsyncTypebox = async (
  fastify,
  opts,
): Promise<void> => {
  fastify.get(
    "/ejercicios",
    {
      schema: {
        summary: "Buscar y listar ejercicios",
        description:
          "Obtiene el catálogo de ejercicios con soporte para búsqueda y paginación.",
        tags: ["Ejercicios"],
        querystring: EjercicioQuerySchema,
        response: {
          200: Type.Array(EjercicioResumenSchema),
        },
        security: [{ bearerAuth: [] }],
      },
      // Lo ideal es que tanto entrenadores como socios puedan ver los ejercicios
      onRequest: [fastify.authenticate],
    },
    async (request, reply) => {
      // request.query ya viene validado y tipado por TypeBox
      const ejercicios = await ejercicioRepository.search(request.query);
      return reply.status(200).send(ejercicios);
    },
  );
};

export default ejerciciosRoutes;
