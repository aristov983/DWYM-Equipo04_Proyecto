import { Type } from "@sinclair/typebox";
import type { Static } from "@sinclair/typebox";

export const RutinaDetalleCreateSchema = Type.Object(
  {
    id_ejercicio: Type.String({ minLength: 4, maxLength: 4 }),

    dia_semana: Type.Integer({ minimum: 1, maximum: 7 }),

    orden: Type.Integer({ minimum: 1 }),

    series: Type.Integer({ minimum: 1 }),

    repeticiones: Type.String({ minLength: 1, maxLength: 20 }),

    descanso_segundos: Type.Optional(Type.Integer({ minimum: 0 })),

    observaciones: Type.Optional(Type.String()),
  },
  {
    examples: [
      {
        id_ejercicio: "0009",
        dia_semana: 1,
        orden: 1,
        series: 4,
        repeticiones: "8-10",
        descanso_segundos: 90,
        observaciones: "Bajar la barra hasta el pecho sin rebotar.",
      },
    ],
  },
);

export const RutinaCreateSchema = Type.Object(
  {
    nombre: Type.String({ minLength: 1, maxLength: 100 }),

    descripcion: Type.Optional(Type.String()),

    detalles: Type.Array(RutinaDetalleCreateSchema, { minItems: 1 }),
  },
  {
    examples: [
      {
        nombre: "Full body principiante",
        descripcion: "Tres días por semana, para socios que recién arrancan.",
        detalles: [
          {
            id_ejercicio: "0009",
            dia_semana: 1,
            orden: 1,
            series: 3,
            repeticiones: "10",
            descanso_segundos: 60,
          },
          {
            id_ejercicio: "0032",
            dia_semana: 1,
            orden: 2,
            series: 3,
            repeticiones: "12",
          },
        ],
      },
    ],
  },
);

export const EjercicioDelDiaSchema = Type.Object(
  {
    id_asignacion: Type.Integer(),

    id_rutina: Type.Integer(),

    rutina: Type.String(),

    dia_semana: Type.Integer(),

    orden: Type.Integer(),

    id_ejercicio: Type.String(),

    ejercicio: Type.String(),

    parte_cuerpo: Type.String(),

    equipamiento: Type.String(),

    gif_url: Type.Union([Type.String(), Type.Null()]),

    series: Type.Integer(),

    repeticiones: Type.String(),

    descanso_segundos: Type.Union([Type.Integer(), Type.Null()]),

    observaciones: Type.Union([Type.String(), Type.Null()]),
  },
  {
    examples: [
      {
        id_asignacion: 12,
        id_rutina: 4,
        rutina: "Full body principiante",
        dia_semana: 1,
        orden: 1,
        id_ejercicio: "0009",
        ejercicio: "barbell bench press",
        parte_cuerpo: "chest",
        equipamiento: "barbell",
        gif_url: "/images/0009-PAgTVaK.jpg",
        series: 3,
        repeticiones: "10",
        descanso_segundos: 60,
        observaciones: null,
      },
    ],
  },
);

//para entrenadores
export const RutinaResumenSchema = Type.Object(
  {
    id_rutina: Type.Integer(),
    nombre: Type.String(),
    descripcion: Type.Union([Type.String(), Type.Null()]),
    fecha_creacion: Type.String(),
    ejercicios: Type.Integer(), //total
    dias: Type.Integer(), //cuantos dias cubre
    asignaciones: Type.Integer(), //cuantos usuarios la tienen asignada
  },
  {
    examples: [
      {
        id_rutina: 4,
        nombre: "Full body principiante",
        descripcion: "Tres días por semana, para socios que recién arrancan.",
        fecha_creacion: "2026-10-28",
        ejercicios: 12,
        dias: 3,
        asignaciones: 5,
      },
    ],
  },
);

//un ejercicio dentro de la plantilla
export const RutinaEjercicioSchema = Type.Object(
  {
    id_detalle: Type.Integer(),
    dia_semana: Type.Integer(),
    orden: Type.Integer(),
    id_ejercicio: Type.String(),
    ejercicio: Type.String(),
    parte_cuerpo: Type.String(),
    equipamiento: Type.String(),
    gif_url: Type.Union([Type.String(), Type.Null()]),
    series: Type.Integer(),
    repeticiones: Type.String(),
    descanso_segundos: Type.Union([Type.Integer(), Type.Null()]),
    observaciones: Type.Union([Type.String(), Type.Null()]),
  },
  {
    examples: [
      {
        id_detalle: 31,
        dia_semana: 1,
        orden: 1,
        id_ejercicio: "0009",
        ejercicio: "barbell bench press",
        parte_cuerpo: "chest",
        equipamiento: "barbell",
        gif_url: "/images/0009-PAgTVaK.jpg",
        series: 3,
        repeticiones: "10",
        descanso_segundos: 60,
        observaciones: null,
      },
    ],
  },
);

//plantilla entera
export const RutinaDetalleSchema = Type.Object(
  {
    id_rutina: Type.Integer(),
    nombre: Type.String(),
    descripcion: Type.Union([Type.String(), Type.Null()]),
    fecha_creacion: Type.String(),
    ejercicios: Type.Array(RutinaEjercicioSchema),
  },
  {
    examples: [
      {
        id_rutina: 4,
        nombre: "Full body principiante",
        descripcion: "Tres días por semana, para socios que recién arrancan.",
        fecha_creacion: "2026-10-28",
        ejercicios: [
          {
            id_detalle: 31,
            dia_semana: 1,
            orden: 1,
            id_ejercicio: "0009",
            ejercicio: "barbell bench press",
            parte_cuerpo: "chest",
            equipamiento: "barbell",
            gif_url: "/images/0009-PAgTVaK.jpg",
            series: 3,
            repeticiones: "10",
            descanso_segundos: 60,
            observaciones: null,
          },
        ],
      },
    ],
  },
);

//asignacion de rutinas de entrenadores
export const AsignarRutinaSchema = Type.Object(
  {
    id_socio: Type.Integer({ minimum: 1 }),
    fecha_fin: Type.Optional(Type.String({ format: "date" })),
  },
  {
    examples: [{ id_socio: 14 }, { id_socio: 14, fecha_fin: "2026-12-31" }],
  },
);

export const AsignacionSchema = Type.Object(
  {
    id_asignacion: Type.Integer(),
    id_rutina: Type.Integer(),
    id_socio: Type.Integer(),
    id_entrenador: Type.Integer(),
    fecha_asignacion: Type.String(),
    fecha_fin: Type.Union([Type.String(), Type.Null()]),
    activa: Type.Boolean(),
  },
  {
    examples: [
      {
        id_asignacion: 12,
        id_rutina: 4,
        id_socio: 14,
        id_entrenador: 3,
        fecha_asignacion: "2026-11-02",
        fecha_fin: null,
        activa: true,
      },
    ],
  },
);

export type RutinaDetalleCreateBody = Static<typeof RutinaDetalleCreateSchema>;
export type RutinaCreateBody = Static<typeof RutinaCreateSchema>;
export type EjercicioDelDia = Static<typeof EjercicioDelDiaSchema>;
export type RutinaResumen = Static<typeof RutinaResumenSchema>;
export type RutinaEjercicio = Static<typeof RutinaEjercicioSchema>;
export type RutinaDetalle = Static<typeof RutinaDetalleSchema>;
export type AsignarRutinaBody = Static<typeof AsignarRutinaSchema>;
export type Asignacion = Static<typeof AsignacionSchema>;
