import createError from "@fastify/error";

export const ArchivoFaltante = createError(
  "ERR_BAD_REQUEST",
  "No se recibió ningún archivo.",
  400,
);

export const ArchivoInvalido = createError(
  "ERR_BAD_REQUEST",
  "El archivo tiene que ser una imagen JPEG, PNG o WebP.",
  400,
);

export const ArchivoDemasiadoGrande = createError(
  "ERR_BAD_REQUEST",
  "La imagen no puede superar los 2 MB.",
  413,
);

export const ErrorDeAlmacenamiento = createError(
  "ERR_STORAGE",
  "No se pudo guardar la imagen. Intentá de nuevo en un momento.",
  502,
);