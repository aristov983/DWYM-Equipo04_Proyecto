import createError from "@fastify/error";

export const MembresiaNotFound = createError(
  "ERR_NOT_FOUND",
  "La membresía especificada no existe.",
  404,
);

export const SocioSinMembresiaActiva = createError(
  "ERR_NO_ACTIVE_MEMBERSHIP",
  "El socio no tiene una membresía activa.",
  409,
);
