import { Type } from "@sinclair/typebox";
import { type FastifyPluginAsyncTypebox } from "@fastify/type-provider-typebox";
import { usuarioRepository } from "../../repositories/usuario.repository.ts";
import type { SignOptions } from "@fastify/jwt";
import {
  UsuarioAuthSchema,
  UsuarioTypeSchema,
  type UsuarioPayload,
} from "../../schemas/usuario-schemas.ts";

const auth: FastifyPluginAsyncTypebox = async (
  fastify,
  opts,
): Promise<void> => {
  fastify.post(
    "/login",
    {
      schema: {
        summary: "Autenticación",
        description:
          "Devuelve un token si el usuario y contraseña estan en la base de datos",
        tags: ["Auth"],
        body: UsuarioAuthSchema,
        response: { 200: Type.Object({ token: Type.String() }) },
      },
    },
    async (request, reply) => {
      const usuario = await usuarioRepository.auth(
        request.body.email,
        request.body.password,
      );
      const payload: UsuarioPayload = {
        id_usuario: usuario.id_usuario,
        email: usuario.email,
        rol: usuario.rol,
      };

      const signOptions: SignOptions = { expiresIn: "8h", notBefore: 0 };
      const token = fastify.jwt.sign(payload, signOptions);

      return reply.status(200).send({ token });
    },
  );

  fastify.get(
    "/me",
    {
      schema: {
        summary: "Obtener mis datos",
        description:
          "Devuelve los datos del usuario autenticado según su token.",
        tags: ["Auth"],
        response: { 200: UsuarioTypeSchema },
        security: [{ bearerAuth: [] }],
      },
      onRequest: [fastify.authenticate],
    },
    async (request, reply) => {
      const usuario = await usuarioRepository.getUsuarioById(
        request.user.id_usuario,
      );

      return reply.status(200).send(usuario);
    },
  );
};

export default auth;
