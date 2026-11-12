import { Type, type Static } from "@sinclair/typebox";

// Esquema para validar los parámetros que llegan en la URL (?q=press&limit=10)
export const EjercicioQuerySchema = Type.Object({
  q: Type.Optional(
    Type.String({ description: "Búsqueda por nombre del ejercicio" }),
  ),
  parte_cuerpo: Type.Optional(
    Type.String({ description: "Filtro exacto por parte del cuerpo" }),
  ),
  equipamiento: Type.Optional(
    Type.String({ description: "Filtro exacto por equipamiento" }),
  ),
  limit: Type.Optional(Type.Integer({ default: 20, minimum: 1, maximum: 50 })),
  offset: Type.Optional(Type.Integer({ default: 0, minimum: 0 })),
},
{
  description: "Filtros del catálogo de ejercicios",
  examples: [
    { q: "press", limit: 10 },
    { parte_cuerpo: "chest", equipamiento: "barbell" },
  ],
});

// Esquema de lo que devolvemos al frontend (resumido, ideal para listas)
export const EjercicioResumenSchema = Type.Object({
  id_ejercicio: Type.String(),
  nombre: Type.String(),
  parte_cuerpo: Type.String(),
  musculo_objetivo: Type.String(),
  equipamiento: Type.String(),
  gif_url: Type.Union([Type.String(), Type.Null()]),
},
{
  examples: [
    {
      id_ejercicio: "0009",
      nombre: "Press de banca con barra",
      parte_cuerpo: "chest",
      musculo_objetivo: "pectorals",
      equipamiento: "barbell",
      gif_url: "videos/0009-7cQmKpL.gif",
    }
  ]
});

// Tipos inferidos para usar en TypeScript
export type EjercicioQuery = Static<typeof EjercicioQuerySchema>;
export type EjercicioResumen = Static<typeof EjercicioResumenSchema>;
