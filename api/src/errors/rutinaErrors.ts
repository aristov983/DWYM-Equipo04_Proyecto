import createError from "@fastify/error";

export const RutinaNotFound = createError(
  "ERR_NOT_FOUND",
  "La rutina especificada no existe o no te pertenece.",
  404,
);

export const SocioNoAsignable = createError(
  "ERR_BAD_REQUEST",
  "El socio indicado no existe o no está activo.",
  400,
);

export const AsignacionNotFound = createError(
  "ERR_NOT_FOUND",
  "La asignación no existe, ya fue desvinculada o no te pertenece.",
  404,
);

export const RutinaConAsignaciones = createError(
  "ERR_CONFLICT",
  "No se puede eliminar la rutina porque está asignada actualmente a uno o más socios. Desvinculá esas asignaciones primero.",
  409,
);
