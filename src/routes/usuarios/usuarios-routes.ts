import {
  Type,
  type FastifyPluginAsyncTypebox,
} from "@fastify/type-provider-typebox";
import { SocioPatchSchema } from "../../schemas/usuario-schemas.ts";
import { usuarioRepository } from "../../repositories/usuario.repository.ts";

const usuariosRoutes: FastifyPluginAsyncTypebox = async (
  fastify,
  opts,
): Promise<void> => {
  fastify.patch(
    "/socios/:id_socio",
    {
      schema: {
        summary: "Modificar datos de un socio",
        description:
          "Modifica los datos solamente de usuarios con rol socio, todas las propiedades del body son opcionales y requiere ser administrador",
        tags: ["Usuarios"],
        body: SocioPatchSchema,
        params: Type.Object({ id_socio: Type.String() }),
        response: { 200: SocioPatchSchema },
        security: [{ bearerAuth: [] }],
      },
      onRequest: [fastify.checkIsAdmin],
    },
    async (request, reply) => {
      const usuarioActualizado = await usuarioRepository.update(
        request.params.id_socio,
        request.body,
      );

      return reply.status(200).send(usuarioActualizado);
    },
  );
};

export default usuariosRoutes;
