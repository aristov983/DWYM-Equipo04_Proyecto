import { Type } from "@sinclair/typebox";
import { type FastifyPluginAsyncTypebox } from "@fastify/type-provider-typebox";
import { usuarioRepository } from "../../repositories/usuario.repository.ts";
import type { SignOptions } from "@fastify/jwt";
import {
  UsuarioAuthSchema,
  UsuarioTypeSchema,
  CambiarPasswordSchema,
  RecuperarPasswordSchema,
  RestablecerPasswordSchema,
  type UsuarioPayload,
} from "../../schemas/usuario-schemas.ts";
import { enviarMailRecuperacion } from "../../services/mail.ts";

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

  fastify.patch(
    "/password",
    {
      schema: {
        summary: "Cambiar mi contraseña",
        description:
          "Permite al usuario autenticado cambiar su contraseña indicando la actual.",
        tags: ["Auth"],
        body: CambiarPasswordSchema,
        response: { 204: Type.Null() },
        security: [{ bearerAuth: [] }],
      },
      onRequest: [fastify.authenticate],
    },
    async (request, reply) => {
      await usuarioRepository.cambiarPassword(
        request.user.id_usuario,
        request.body.password_actual,
        request.body.password_nueva,
      );
      return reply.status(204).send(null);
    },
  );

  fastify.post(
    "/recuperar-password",
    {
      schema: {
        summary: "Pedir un enlace para recuperar la contraseña",
        description:
          "Genera un token de un solo uso y lo envía por mail. Responde 204 " +
          "siempre, exista o no el email, para no revelar qué direcciones " +
          "están registradas.",
        tags: ["Auth"],
        body: RecuperarPasswordSchema,
        response: { 204: Type.Null() },
      },
    },
    async (request, reply) => {
      const reset = await usuarioRepository.crearTokenReset(request.body.email);

      // reset es null si el email no existe: igual respondemos 204.
      if (reset) {
        void enviarMailRecuperacion(
          request.body.email,
          reset.nombre,
          reset.token,
        ).catch((error: unknown) => {
          request.log.error(
            { err: error, email: request.body.email },
            "No se pudo enviar el mail de recuperación",
          );
        });
      }

      return reply.status(204).send(null);
    },
  );

  fastify.post(
    "/restablecer-password",
    {
      schema: {
        summary: "Restablecer la contraseña con un token",
        description:
          "Canjea el token recibido por mail por una contraseña nueva. " +
          "El token es de un solo uso y vence a los 30 minutos.",
        tags: ["Auth"],
        body: RestablecerPasswordSchema,
        response: { 204: Type.Null() },
      },
    },
    async (request, reply) => {
      await usuarioRepository.restablecerPassword(
        request.body.token,
        request.body.password_nueva,
      );

      return reply.status(204).send(null);
    },
  );
};

export default auth;
