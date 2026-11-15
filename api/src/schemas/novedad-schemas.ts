import { Type } from "@sinclair/typebox";
import type { Static } from "@sinclair/typebox";

export const NovedadPublicSchema = Type.Object(
  {
    id_novedad: Type.Integer(),
    titulo: Type.String(),
    contenido: Type.String(),
    imagen_url: Type.Union([Type.String(), Type.Null()]),
    fecha_publicacion: Type.String({ format: "date" }),
  },
  {
    examples: [
      {
        id_novedad: 3,
        titulo: "Nuevos horarios de verano",
        contenido:
          "A partir de diciembre abrimos de 6:00 a 23:00 de lunes a viernes.",
        imagen_url: "/img/novedades/horarios.jpg",
        fecha_publicacion: "2026-11-20",
      },
    ],
  },
);

export const NovedadAdminSchema = Type.Object(
  {
    id_novedad: Type.Integer(),
    titulo: Type.String(),
    contenido: Type.String(),
    imagen_url: Type.Union([Type.String(), Type.Null()]),
    fecha_publicacion: Type.String({ format: "date" }),
    publicada: Type.Boolean(),
  },
  {
    examples: [
      {
        id_novedad: 7,
        titulo: "Promoción de verano",
        contenido: "20% off en el pase trimestral durante todo diciembre.",
        imagen_url: "/img/novedades/discount.jpg",
        fecha_publicacion: "2026-12-01",
        publicada: false,
      },
    ],
  },
);

export const NovedadParamsSchema = Type.Object(
  {
    id: Type.Integer({ minimum: 1 }),
  },
  {
    examples: [{ id: 7 }],
  },
);

// Esquema PATCH: Todos los campos son opcionales
export const NovedadPatchSchema = Type.Object(
  {
    titulo: Type.Optional(Type.String({ minLength: 1 })),
    contenido: Type.Optional(Type.String({ minLength: 1 })),
    imagen_url: Type.Optional(
      Type.Union([Type.String({ maxLength: 255 }), Type.Null()]),
    ),
    publicada: Type.Optional(Type.Boolean()),
  },
  {
    examples: [
      { publicada: true },
      {
        titulo: "Nuevos horarios de verano (actualizado)",
        contenido: "Desde el 1 de diciembre: 6:00 a 23:00 de lunes a viernes.",
      },
    ],
  },
);

export const NovedadCreateSchema = Type.Object(
  {
    titulo: Type.String({ minLength: 1, maxLength: 150 }),
    contenido: Type.String({ minLength: 1 }),
    imagen_url: Type.Optional(
      Type.Union([Type.String({ maxLength: 255 }), Type.Null()]),
    ),
    publicada: Type.Optional(Type.Boolean({ default: true })),
  },
  {
    examples: [
      {
        titulo: "Cerramos el 1 de enero",
        contenido: "El gimnasio permanece cerrado por el feriado.",
        publicada: true,
      },
      {
        titulo: "Llegaron las cintas nuevas",
        contenido: "Sumamos cuatro cintas de última generación a la sala.",
        imagen_url: "/img/novedades/cintas.jpg",
      },
    ],
  },
);

export const NovedadDeleteResponseSchema = Type.Object(
  {
    message: Type.String(),
    id_novedad: Type.Integer(),
  },
  {
    examples: [{ message: "Novedad eliminada correctamente.", id_novedad: 7 }],
  },
);

export type Novedad = Static<typeof NovedadPublicSchema>;
export type NovedadAdmin = Static<typeof NovedadAdminSchema>;
export type NovedadPatchBody = Static<typeof NovedadPatchSchema>;
export type NovedadCreateBody = Static<typeof NovedadCreateSchema>;
