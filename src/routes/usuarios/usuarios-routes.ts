import {
  Type,
  type FastifyPluginAsyncTypebox,
} from "@fastify/type-provider-typebox";
import {
  SocioGetSchema,
  SocioPatchSchema,
  SocioCreateSchema,
  SocioBajaSchema,
  EntrenadorCreateSchema,
  EntrenadorResponseSchema,
} from "../../schemas/usuario-schemas.ts";
import { usuarioRepository } from "../../repositories/usuario.repository.ts";

const usuariosRoutes: FastifyPluginAsyncTypebox = async (
  fastify,
  opts,
): Promise<void> => {
  fastify.get(
    "/socios/:id_socio",
    {
      schema: {
        summary: "Ver los datos de un socio",
        description:
          "Visualiza los datos de un socio, requiere ser entrenador o administrador.",
        tags: ["Usuarios"],
        params: Type.Object({ id_socio: Type.String() }),
        response: { 200: SocioGetSchema },
        security: [{ bearerAuth: [] }],
      },
      onRequest: [fastify.isTrainerOrAdmin],
    },
    async (request, reply) => {
      const datosUsuario = await usuarioRepository.getById(
        request.params.id_socio,
      );

      return reply.status(200).send(datosUsuario);
    },
  );

  fastify.post(
    "/socios",
    {
      schema: {
        summary: "Dar de alta un socio",
        description: "Permite a un administrador registrar un nuevo socio.",
        tags: ["Usuarios"],
        body: SocioCreateSchema,
        response: {
          201: SocioGetSchema,
        },
        security: [{ bearerAuth: [] }],
      },
      onRequest: [fastify.checkIsAdmin],
    },
    async (request, reply) => {
      const socio = await usuarioRepository.createSocio(request.body);

      return reply.status(201).send(socio);
    },
  );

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

  fastify.post(
    "/entrenadores",
    {
      schema: {
        summary: "Dar de alta un entrenador",
        description:
          "Permite a un administrador registrar un nuevo entrenador y habilitar su acceso al sistema.",
        tags: ["Usuarios"],
        body: EntrenadorCreateSchema,
        response: {
          201: EntrenadorResponseSchema,
        },
        security: [{ bearerAuth: [] }],
      },

      onRequest: [fastify.checkIsAdmin],
    },

    async (request, reply) => {
      const entrenador = await usuarioRepository.createEntrenador(request.body);

      return reply.status(201).send(entrenador);
    },
  );

  fastify.delete(
    "/socios/:id_socio",
    {
      schema: {
        summary: "Dar de baja a un socio",
        description:
          "Da de baja a un usuario con rol socio: le retira el acceso al sistema y cancela su membresia activa para detener los cobros futuros. El historial del socio no se borra. Requiere ser administrador.",
        tags: ["Usuarios"],
        params: Type.Object({ id_socio: Type.String() }),
        response: { 200: SocioBajaSchema },
        security: [{ bearerAuth: [] }],
      },
      onRequest: [fastify.checkIsAdmin],
    },
    async (request, reply) => {
      const socioDadoDeBaja = await usuarioRepository.darDeBaja(
        request.params.id_socio,
      );

      return reply.status(200).send(socioDadoDeBaja);
    },
  );
};

export default usuariosRoutes;
