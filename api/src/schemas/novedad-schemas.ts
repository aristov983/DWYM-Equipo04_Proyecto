import { Type } from "@sinclair/typebox";
import type { Static } from "@sinclair/typebox";
import { FECHA_NACIMIENTO_FORMAT } from "./validators/fecha-nacimiento.ts";

export const NovedadPublicSchema = Type.Object({
  id_novedad: Type.Integer(),
  titulo: Type.String(),
  contenido: Type.String(),
  imagen_url: Type.Union([Type.String(), Type.Null()]),
  fecha_publicacion: Type.String({ format: FECHA_NACIMIENTO_FORMAT }),
});

export const NovedadAdminSchema = Type.Object({
  id_novedad: Type.Integer(),
  titulo: Type.String(),
  contenido: Type.String(),
  imagen_url: Type.Union([Type.String(), Type.Null()]),
  fecha_publicacion: Type.String({ format: FECHA_NACIMIENTO_FORMAT }),
  publicada: Type.Boolean(),
});

export const NovedadParamsSchema = Type.Object({
  id: Type.Integer({ minimum: 1 }),
});

// Esquema PATCH: Todos los campos son opcionales
export const NovedadPatchSchema = Type.Object({
  titulo: Type.Optional(Type.String({ minLength: 1 })),
  contenido: Type.Optional(Type.String({ minLength: 1 })),
  imagen_url:Type.Optional(Type.Union([Type.String({ maxLength: 255}), Type.Null()])),
  publicada: Type.Optional(Type.Boolean()),
});

export const NovedadCreateSchema = Type.Object({
  titulo: Type.String({ minLength: 1, maxLength: 150 }),
  contenido: Type.String({ minLength: 1 }),
  imagen_url:Type.Optional(Type.Union([Type.String({ maxLength: 255}), Type.Null()])),
  publicada: Type.Optional(Type.Boolean({ default: true })),
});

export const NovedadDeleteResponseSchema = Type.Object({
  message: Type.String(),
  id_novedad: Type.Integer(),
});

export type Novedad = Static<typeof NovedadPublicSchema>;
export type NovedadAdmin = Static<typeof NovedadAdminSchema>;
export type NovedadPatchBody = Static<typeof NovedadPatchSchema>;
export type NovedadCreateBody = Static<typeof NovedadCreateSchema>;
