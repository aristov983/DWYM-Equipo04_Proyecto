import createError from "@fastify/error";

export const MembresiaNotFound = createError(
  "ERR_NOT_FOUND",
  "La membresía especificada no existe.",
  404,
);