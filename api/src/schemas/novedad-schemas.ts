import { Type } from "@sinclair/typebox";
import type { Static } from "@sinclair/typebox";
import { FECHA_NACIMIENTO_FORMAT } from "./validators/fecha-nacimiento.ts";

export const NovedadPublicSchema = Type.Object({
  titulo: Type.String(),
  contenido: Type.String(),
  fecha_publicacion: Type.String({ format: FECHA_NACIMIENTO_FORMAT }),
});

export const NovedadAdminSchema = Type.Object({
  titulo: Type.String(),
  contenido: Type.String(),
  fecha_publicacion: Type.String({ format: FECHA_NACIMIENTO_FORMAT }),
  publicada: Type.Boolean(),
});

export type Novedad = Static<typeof NovedadPublicSchema>;
export type NovedadAdmin = Static<typeof NovedadAdminSchema>;
