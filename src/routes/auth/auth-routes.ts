import { Type } from "@sinclair/typebox";
import { type FastifyPluginAsyncTypebox } from "@fastify/type-provider-typebox";
import { usuarioRepository } from "../../repositories/usuario.repository.ts";
import type { SignOptions } from "@fastify/jwt";
import {
  UsuarioAuthSchema,
  type Usuario,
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
      const payload: Usuario = await usuarioRepository.auth(
        request.body.email,
        request.body.password,
      );

      const signOptions: SignOptions = { expiresIn: "8h", notBefore: 1 };
      const token = fastify.jwt.sign(payload, signOptions);

      return reply.status(200).send({ token });
    },
  );
};

export default auth;
