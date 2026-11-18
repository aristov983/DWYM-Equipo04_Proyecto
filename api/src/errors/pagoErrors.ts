import createError from "@fastify/error";

export const MembresiaNotFound = createError(
  "ERR_NOT_FOUND",
  "La membresía especificada no existe o no está activa.",
  404,
);

export const SocioSinMembresiaActiva = createError(
  "ERR_NO_ACTIVE_MEMBERSHIP",
  "El socio no tiene una membresía activa.",
  409,
);

export const PlanNoRenovable = createError(
  "ERR_PLAN_NO_RENOVABLE",
  "La membresía venció y su plan ya no está activo. Asigne un plan nuevo al socio antes de registrar el pago.",
  409,
);

export const PagoExcedeSaldo = createError(
  "ERR_PAGO_EXCEDE_SALDO",
  "El monto ($%s) supera el saldo pendiente de la membresía ($%s). No se admiten pagos con saldo a favor.",
  400,
);

export const MembresiaYaPaga = createError(
  "ERR_MEMBRESIA_YA_PAGA",
  "La membresía no tiene saldo pendiente: ya está paga hasta su vencimiento.",
  409,
);
