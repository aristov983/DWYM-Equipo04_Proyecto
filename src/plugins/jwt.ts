import fp from "fastify-plugin";
import jwt, { type FastifyJwtNamespace } from "@fastify/jwt";
import type { FastifyReply, FastifyRequest } from "fastify";
import type { Usuario } from "../schemas/usuario-schemas.ts";
import { ForbiddenError } from "../errors/authErrors.ts";

/**
 * JSON Web Token (JWT) es un estándar abierto para transmitir información de forma segura entre cliente y servidor como un objeto JSON firmado digitalmente.
 * En Node.js y Fastify, se utiliza principalmente para autenticación y autorización stateless (sin guardar sesiones en la base de datos o memoria).
 */

export default fp(async (fastify) => {
  const secreto = process.env.FASTIFY_SECRET;
  if (!secreto) {
    throw new Error();
  }
  fastify.register(jwt, {
    secret: secreto,
  });

  /**
   * Decorador de autenticación.
   */
  fastify.decorate(
    "authenticate",
    async function (req: FastifyRequest, rep: FastifyReply) {
      await req.jwtVerify();
    },
  );

  fastify.decorate(
    "checkIsAdmin",
    async function (req: FastifyRequest, rep: FastifyReply) {
      await req.jwtVerify();
      if (!req.user.rol.includes("administrador")) {
        throw new ForbiddenError("");
      }
    },
  );

  fastify.decorate(
    "isTrainerOrAdmin",
    async function (req: FastifyRequest, rep: FastifyReply) {
      await req.jwtVerify();
      if (
        !req.user.rol.includes("administrador") &&
        !req.user.rol.includes("entrenador")
      ) {
        throw new ForbiddenError("");
      }
    },
  );
});

declare module "fastify" {
  interface FastifyInstance extends FastifyJwtNamespace<{}> {
    authenticate(request: any, reply: any): void;
    checkIsAdmin(request: any, reply: any): void;
    isTrainerOrAdmin(request: any, reply: any): void;
  }
}

/**
 * Esto es para que:
 * 1. Cuando generamos un token JWT sabe la estructura que debe tener un usuario, es decir, id, nombre, roles, si falta alguna propiedad no lo genera, por SEGURIDAD es buena practica.
 * 2. Nos facilita 1000 veces la forma de checkear que un usuario sea admin o no.
 */
declare module "@fastify/jwt" {
  interface FastifyJWT {
    payload: Usuario;
    user: Usuario;
  }
}
