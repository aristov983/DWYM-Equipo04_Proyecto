import { Type } from "@sinclair/typebox";
import type { Static } from "@sinclair/typebox";
import { FECHA_NACIMIENTO_FORMAT } from "./validators/fecha-nacimiento.ts";

const RolUsuario = Type.Union([
  Type.Literal("administrador"),
  Type.Literal("entrenador"),
  Type.Literal("socio"),
]);

const EstadoUsuario = Type.Union([
  Type.Literal("activo"),
  Type.Literal("inactivo"),
]);

//Esquemas para usuario

export const UsuarioTypeSchema = Type.Object(
  {
    id_usuario: Type.Integer(),
    email: Type.String({ minLength: 1, maxLength: 120 }),
    telefono: Type.Union([Type.String({ maxLength: 30 }), Type.Null()]),
    nombre: Type.String({ maxLength: 60 }),
    apellido: Type.String({ maxLength: 60 }),
    rol: RolUsuario,
    estado: EstadoUsuario,
    fecha_nacimiento: Type.Union([
      Type.String({ format: FECHA_NACIMIENTO_FORMAT }),
      Type.Null(),
    ]),
    fecha_alta: Type.String({ maxLength: 11 }),

    //perfil deportivo pongo null para admin y entrenadores
    altura_cm: Type.Union([Type.Number(), Type.Null()]),
    objetivo: Type.Union([Type.String({ maxLength: 120 }), Type.Null()]),
    foto_url: Type.Union([Type.String(), Type.Null()]),
  },
  {
    examples: [
      {
        id_usuario: 10,
        email: "lucas.fernandez@mail.com",
        telefono: "099300300",
        nombre: "Lucas",
        apellido: "Fernández",
        rol: "socio",
        estado: "activo",
        fecha_nacimiento: "1998-04-22",
        fecha_alta: "2026-03-15",
        altura_cm: 178,
        objetivo: "Ganar masa muscular",
        foto_url: null,
      },
      {
        id_usuario: 3,
        email: "emmanuel@gimnasio.uy",
        telefono: null,
        nombre: "Emmanuel",
        apellido: "Aristov",
        rol: "entrenador",
        estado: "activo",
        fecha_nacimiento: null,
        fecha_alta: "2026-02-01",
        altura_cm: null,
        objetivo: null,
        foto_url: null,
      },
    ],
  },
);

export const UsuarioPayloadSchema = Type.Object(
  {
    id_usuario: Type.Integer(),
    email: Type.String({ format: "email", maxLength: 120 }),
    rol: RolUsuario,
  },
  {
    examples: [
      { id_usuario: 1, email: "admin@gimnasio.uy", rol: "administrador" },
    ],
  },
);

// Tipos para listado de usuarios
// Columnas por las que se permite ordenar el listado de usuarios (lista blanca).
export const ORDENAR_USUARIO_POR = [
  "id_usuario",
  "nombre",
  "apellido",
  "email",
  "rol",
  "estado",
  "fecha_nacimiento",
  "fecha_alta",
] as const;

// Query de GET /usuarios: paginación + filtros + orden.
// Todo lo que entra por la URL se valida acá: tipos, largos máximos, fechas reales y
// enums cerrados. Los valores después viajan a la base como parámetros ($1, $2...).
export const UsuarioQuerySchema = Type.Object(
  {
    page: Type.Integer({
      minimum: 1,
      default: 1,
      description: "Número de página que quiero obtener.",
    }),
    limit: Type.Integer({
      minimum: 1,
      maximum: 100,
      default: 10,
      description: "Cantidad de usuarios por página (máximo 100).",
    }),
    nombre: Type.Optional(
      Type.String({
        minLength: 1,
        maxLength: 60,
        description: "Búsqueda parcial por nombre (sin distinguir mayúsculas).",
      }),
    ),
    apellido: Type.Optional(
      Type.String({
        minLength: 1,
        maxLength: 60,
        description:
          "Búsqueda parcial por apellido (sin distinguir mayúsculas).",
      }),
    ),
    rol: Type.Optional(
      Type.Unsafe<"administrador" | "entrenador" | "socio">(
        Type.String({
          enum: ["administrador", "entrenador", "socio"],
          description: "Filtra por rol.",
        }),
      ),
    ),
    estado: Type.Optional(
      Type.Unsafe<"activo" | "inactivo">(
        Type.String({
          enum: ["activo", "inactivo"],
          description: "Filtra por estado.",
        }),
      ),
    ),
    fecha_nacimiento_desde: Type.Optional(
      Type.String({
        format: "date",
        description: "Nacidos desde esta fecha (YYYY-MM-DD), inclusive.",
      }),
    ),
    fecha_nacimiento_hasta: Type.Optional(
      Type.String({
        format: "date",
        description: "Nacidos hasta esta fecha (YYYY-MM-DD), inclusive.",
      }),
    ),
    fecha_alta_desde: Type.Optional(
      Type.String({
        format: "date",
        description: "Dados de alta desde esta fecha (YYYY-MM-DD), inclusive.",
      }),
    ),
    fecha_alta_hasta: Type.Optional(
      Type.String({
        format: "date",
        description: "Dados de alta hasta esta fecha (YYYY-MM-DD), inclusive.",
      }),
    ),
    ordenar_por: Type.Unsafe<(typeof ORDENAR_USUARIO_POR)[number]>(
      Type.String({
        enum: [...ORDENAR_USUARIO_POR],
        default: "apellido",
        description: "Columna por la que se ordena el listado.",
      }),
    ),
    orden: Type.Unsafe<"asc" | "desc">(
      Type.String({
        enum: ["asc", "desc"],
        default: "asc",
        description: "Orden ascendente o descendente.",
      }),
    ),
  },
  {
    examples: [
      { page: 1, limit: 10, ordenar_por: "apellido", orden: "asc" },
      {
        page: 1,
        limit: 20,
        rol: "socio",
        estado: "activo",
        ordenar_por: "fecha_alta",
        orden: "desc",
      },
    ],
  },
);

// Respuesta de GET /usuarios. `total` es la cantidad de usuarios que cumplen los filtros
// (no solo los de esta página).
export const UsuarioListadoSchema = Type.Object(
  {
    total: Type.Integer(),
    page: Type.Integer(),
    limit: Type.Integer(),
    last_page: Type.Integer(),
    usuarios: Type.Array(UsuarioTypeSchema),
  },
  {
    examples: [
      {
        total: 37,
        page: 1,
        limit: 10,
        last_page: 4,
        usuarios: [
          {
            id_usuario: 10,
            email: "lucas.fernandez@mail.com",
            telefono: "099300300",
            nombre: "Lucas",
            apellido: "Fernández",
            rol: "socio",
            estado: "activo",
            fecha_nacimiento: "1998-04-22",
            fecha_alta: "2026-03-15",
            altura_cm: 178,
            objetivo: "Ganar masa muscular",
            foto_url: null,
          },
        ],
      },
    ],
  },
);

export const CambiarPasswordSchema = Type.Object(
  {
    password_actual: Type.String({ minLength: 1 }),
    password_nueva: Type.String({ minLength: 8 }),
  },
  {
    examples: [
      { password_actual: "Gimnasio2026!", password_nueva: "NuevaClave2026!" },
    ],
  },
);

export const RecuperarPasswordSchema = Type.Object(
  {
    email: Type.String({ format: "email", maxLength: 120 }),
  },
  {
    examples: [{ email: "candela@mail.com" }],
  },
);

export const RestablecerPasswordSchema = Type.Object(
  {
    token: Type.String({ minLength: 64, maxLength: 64 }),
    password_nueva: Type.String({ minLength: 8 }),
  },
  {
    examples: [
      {
        token:
          "a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1b2",
        password_nueva: "NuevaClave2026!",
      },
    ],
  },
);

export const UsuarioAuthSchema = Type.Object(
  {
    email: Type.String(),
    password: Type.String(),
  },
  {
    examples: [
      {
        email: "admin@gimnasio.uy",
        password: "Gimnasio2026!",
      },
      {
        email: "emmanuel@gimnasio.uy",
        password: "Gimnasio2026!",
      },
      {
        email: "lucas.fernandez@mail.com",
        password: "Gimnasio2026!",
      },
      {
        email: "joaquin.mendez@mail.com",
        password: "Gimnasio2026!",
      },
    ],
  },
);

//Esquemas para socios

export const SocioCreateSchema = Type.Object(
  {
    email: Type.String({ format: "email", maxLength: 120 }),

    telefono: Type.Optional(Type.String({ maxLength: 30 })),

    password: Type.String({ minLength: 8 }),

    nombre: Type.String({ minLength: 1, maxLength: 60 }),

    apellido: Type.String({ minLength: 1, maxLength: 60 }),

    info_deportiva: Type.Optional(
      Type.Object({
        fecha_nacimiento: Type.Optional(
          Type.String({ format: FECHA_NACIMIENTO_FORMAT }),
        ),

        altura_cm: Type.Optional(Type.Number({ minimum: 60, maximum: 260 })),

        objetivo: Type.Optional(Type.String({ maxLength: 120 })),

        observaciones: Type.Optional(Type.String()),
      }),
    ),
  },
  {
    examples: [
      {
        email: "martin.perez@mail.com",
        telefono: "099300301",
        password: "Gimnasio2026!",
        nombre: "Martín",
        apellido: "Pérez",
        info_deportiva: {
          fecha_nacimiento: "1996-01-30",
          altura_cm: 181.5,
          objetivo: "Ganar masa muscular",
          observaciones: "Evitar press militar por molestia en hombro.",
        },
      },
      {
        email: "sofia.rodriguez@mail.com",
        password: "Gimnasio2026!",
        nombre: "Sofía",
        apellido: "Rodríguez",
      },
    ],
  },
);

export const SocioGetSchema = Type.Object(
  {
    id_usuario: Type.Number(),
    nombre: Type.String({ minLength: 1, maxLength: 60 }),
    apellido: Type.String({ minLength: 1, maxLength: 60 }),
    email: Type.String({ format: "email", maxLength: 120 }),
    telefono: Type.String({ maxLength: 30 }),
    estado: Type.Union([Type.Literal("activo"), Type.Literal("inactivo")]),
    fecha_alta: Type.String({ maxLength: 11 }),
    fecha_nacimiento: Type.String({ format: FECHA_NACIMIENTO_FORMAT }),
    altura_cm: Type.Number({ minimum: 60, maximum: 260 }),
    objetivo: Type.String({ maxLength: 120 }),
    observaciones: Type.String(),
  },
  {
    examples: [
      {
        id_usuario: 10,
        nombre: "Lucas",
        apellido: "Fernández",
        email: "lucas.fernandez@mail.com",
        telefono: "099300300",
        estado: "activo",
        fecha_alta: "2026-03-15",
        fecha_nacimiento: "1998-04-22",
        altura_cm: 178,
        objetivo: "Ganar masa muscular",
        observaciones: "Sin lesiones previas.",
      },
    ],
  },
);

export const SocioPatchSchema = Type.Object(
  {
    nombre: Type.Optional(Type.String({ minLength: 1, maxLength: 60 })),
    apellido: Type.Optional(Type.String({ minLength: 1, maxLength: 60 })),
    email: Type.Optional(Type.String({ format: "email", maxLength: 120 })),
    telefono: Type.Optional(Type.String({ maxLength: 30 })),
    estado: Type.Optional(
      Type.Union([Type.Literal("activo"), Type.Literal("inactivo")]),
    ),
    fecha_nacimiento: Type.Optional(
      Type.String({ format: FECHA_NACIMIENTO_FORMAT }),
    ),
    altura_cm: Type.Optional(Type.Number({ minimum: 60, maximum: 260 })),
    objetivo: Type.Optional(Type.String({ maxLength: 120 })),
    observaciones: Type.Optional(Type.String()),
  },
  {
    examples: [
      // 1. Actualizar todo completo (incluye datos personales, estado e info deportiva)
      {
        nombre: "Candela",
        apellido: "Carbone",
        email: "candela@mail.com",
        telefono: "099300300",
        estado: "activo",
        fecha_nacimiento: "2004-06-12",
        altura_cm: 165.5,
        objetivo: "Tonificar y ganar fuerza",
        observaciones: "Sin lesiones previas.",
      },
      // 2. Actualizar únicamente la información deportiva
      {
        fecha_nacimiento: "1996-01-30",
        altura_cm: 181.5,
        objetivo: "Ganar masa muscular",
        observaciones: "Evitar press militar por molestia en hombro.",
      },
      // 3. Actualizar datos personales sin modificar el estado
      {
        nombre: "Martin",
        apellido: "Perez",
        email: "martin.perez@mail.com",
        telefono: "099300301",
      },
    ],
  },
);

export const SocioDatosPatchSchema = Type.Object(
  {
    nombre: Type.Optional(Type.String({ minLength: 1, maxLength: 60 })),
    apellido: Type.Optional(Type.String({ minLength: 1, maxLength: 60 })),
    email: Type.Optional(Type.String({ format: "email", maxLength: 120 })),
    telefono: Type.Optional(Type.String({ maxLength: 30 })),

    //perfil deportivo. no pongo observaciones porque lo escribe el entrenador y asi el socio no lo borra
    fecha_nacimiento: Type.Optional(
      Type.String({ format: FECHA_NACIMIENTO_FORMAT }),
    ),
    altura_cm: Type.Optional(Type.Number({ minimum: 60, maximum: 260 })),
    objetivo: Type.Optional(Type.String({ maxLength: 120 })),
  },
  {
    description: "Actualizar mis datos personales y mi perfil deportivo.",
    examples: [
      {
        email: "candela.nueva@mail.com",
        telefono: "099300300",
      },
    ],
  },
);

export const SocioDatosSchema = Type.Object(
  {
    id_usuario: Type.Integer(),
    nombre: Type.String({ minLength: 1, maxLength: 60 }),
    apellido: Type.String({ minLength: 1, maxLength: 60 }),
    email: Type.String({ format: "email", maxLength: 120 }),
    telefono: Type.String({ maxLength: 30 }),
  },
  {
    examples: [
      {
        id_usuario: 10,
        nombre: "Lucas",
        apellido: "Fernández",
        email: "lucas.fernandez@mail.com",
        telefono: "099300300",
      },
    ],
  },
);

export const MisDatosSchema = Type.Object(
  {
    id_usuario: Type.Integer(),
    nombre: Type.String({ minLength: 1, maxLength: 60 }),
    apellido: Type.String({ minLength: 1, maxLength: 60 }),
    email: Type.String({ format: "email", maxLength: 120 }),
    telefono: Type.Union([Type.String({ maxLength: 30 }), Type.Null()]),
    fecha_nacimiento: Type.Union([Type.String(), Type.Null()]),
    altura_cm: Type.Union([Type.Number(), Type.Null()]),
    objetivo: Type.Union([Type.String({ maxLength: 120 }), Type.Null()]),
  },
  {
    examples: [
      {
        id_usuario: 10,
        nombre: "Lucas",
        apellido: "Fernández",
        email: "lucas.fernandez@mail.com",
        telefono: "099300300",
        fecha_nacimiento: "1998-04-22",
        altura_cm: 178,
        objetivo: "Ganar masa muscular",
      },
    ],
  },
);

export const SocioEstadoSchema = Type.Object(
  {
    id_socio: Type.Integer(),

    nombre: Type.String({ minLength: 1, maxLength: 60 }),

    apellido: Type.String({ minLength: 1, maxLength: 60 }),

    email: Type.String({ format: "email", maxLength: 120 }),

    estado_usuario: Type.Union([
      Type.Literal("activo"),
      Type.Literal("inactivo"),
    ]),

    plan: Type.Union([Type.String(), Type.Null()]),

    id_membresia: Type.Union([Type.Integer(), Type.Null()]),

    fecha_inicio: Type.Union([Type.String(), Type.Null()]),

    fecha_vencimiento: Type.Union([Type.String(), Type.Null()]),

    precio_acordado: Type.Union([Type.Number(), Type.Null()]),

    total_pagado: Type.Number(),

    saldo_pendiente: Type.Union([Type.Number(), Type.Null()]),

    situacion: Type.Union([Type.Literal("Al dia"), Type.Literal("Moroso")]),
  },
  {
    examples: [
      {
        id_socio: 10,
        nombre: "Lucas",
        apellido: "Fernández",
        email: "lucas.fernandez@mail.com",
        estado_usuario: "activo",
        plan: "Mensual full",
        id_membresia: 4,
        fecha_inicio: "2026-11-01",
        fecha_vencimiento: "2026-11-30",
        precio_acordado: 1800,
        total_pagado: 1800,
        saldo_pendiente: 0,
        situacion: "Al dia",
      },
      {
        id_socio: 15,
        nombre: "Joaquín",
        apellido: "Méndez",
        email: "joaquin.mendez@mail.com",
        estado_usuario: "activo",
        plan: "Mensual full",
        id_membresia: 9,
        fecha_inicio: "2026-10-01",
        fecha_vencimiento: "2026-10-31",
        precio_acordado: 1800,
        total_pagado: 900,
        saldo_pendiente: 900,
        situacion: "Moroso",
      },
    ],
  },
);

export const SocioBajaSchema = Type.Object(
  {
    id_usuario: Type.Integer(),
    nombre: Type.String(),
    apellido: Type.String(),
    estado: EstadoUsuario,
    membresia_cancelada: Type.Boolean(),
  },
  {
    examples: [
      {
        id_usuario: 10,
        nombre: "Lucas",
        apellido: "Fernández",
        estado: "inactivo",
        membresia_cancelada: true,
      },
    ],
  },
);

//Esquemas para entrenadores

export const EntrenadorCreateSchema = Type.Object(
  {
    email: Type.String({ format: "email", maxLength: 120 }),

    telefono: Type.Optional(Type.String({ maxLength: 30 })),

    password: Type.String({ minLength: 8 }),

    nombre: Type.String({ minLength: 1, maxLength: 60 }),

    apellido: Type.String({ minLength: 1, maxLength: 60 }),
  },
  {
    examples: [
      {
        email: "nicolas@gimnasio.uy",
        telefono: "099400400",
        password: "Gimnasio2026!",
        nombre: "Nicolás",
        apellido: "Díaz",
      },
    ],
  },
);

export const EntrenadorResponseSchema = Type.Object(
  {
    id_usuario: Type.Integer(),

    email: Type.String({ format: "email", maxLength: 120 }),

    telefono: Type.Union([Type.String({ maxLength: 30 }), Type.Null()]),

    nombre: Type.String({ minLength: 1, maxLength: 60 }),

    apellido: Type.String({ minLength: 1, maxLength: 60 }),

    rol: Type.Literal("entrenador"),

    estado: Type.Union([Type.Literal("activo"), Type.Literal("inactivo")]),

    fecha_alta: Type.String({ maxLength: 11 }),
  },
  {
    examples: [
      {
        id_usuario: 3,
        email: "emmanuel@gimnasio.uy",
        telefono: "099400401",
        nombre: "Emmanuel",
        apellido: "Aristov",
        rol: "entrenador",
        estado: "activo",
        fecha_alta: "2026-02-01",
      },
    ],
  },
);

export const EntrenadorBajaSchema = Type.Object(
  {
    id_usuario: Type.Integer(),
    nombre: Type.String(),
    apellido: Type.String(),
    estado: EstadoUsuario,
  },
  {
    examples: [
      {
        id_usuario: 3,
        nombre: "Emmanuel",
        apellido: "Aristov",
        estado: "inactivo",
      },
    ],
  },
);

//socio visto por el entrenador
export const SocioDelEntrenadorSchema = Type.Object(
  {
    id_usuario: Type.Integer(),
    nombre: Type.String(),
    apellido: Type.String(),
    email: Type.String(),
    id_asignacion: Type.Union([Type.Integer(), Type.Null()]),
    id_rutina: Type.Union([Type.Integer(), Type.Null()]),
    rutina: Type.Union([Type.String(), Type.Null()]),
    fecha_asignacion: Type.Union([Type.String(), Type.Null()]),
  },
  {
    examples: [
      {
        id_usuario: 10,
        nombre: "Lucas",
        apellido: "Fernández",
        email: "lucas.fernandez@mail.com",
        id_asignacion: 12,
        id_rutina: 4,
        rutina: "Full body principiante",
        fecha_asignacion: "2026-11-02",
      },
      {
        id_usuario: 15,
        nombre: "Joaquín",
        apellido: "Méndez",
        email: "joaquin.mendez@mail.com",
        id_asignacion: null,
        id_rutina: null,
        rutina: null,
        fecha_asignacion: null,
      },
    ],
  },
);

export const FotoPerfilSchema = Type.Object(
  {
    foto_url: Type.String(),
  },
  {
    examples: [
      {
        foto_url:
          "https://ryhanyhnoonwopzkpmon.supabase.co/storage/v1/object/public/perfiles/usuario-6-3f2a9c1e.jpg",
      },
    ],
  },
);

export const EntrenadorPatchSchema = Type.Object(
  {
    nombre: Type.Optional(Type.String({ minLength: 1, maxLength: 60 })),
    apellido: Type.Optional(Type.String({ minLength: 1, maxLength: 60 })),
    email: Type.Optional(Type.String({ format: "email", maxLength: 120 })),
    telefono: Type.Optional(Type.String({ maxLength: 30 })),
  },
  {
    examples: [
      { telefono: "099400402" },
      {
        nombre: "Emmanuel",
        apellido: "Aristov",
        email: "emmanuel.aristov@gimnasio.uy",
        telefono: "099400402",
      },
    ],
  },
);

//Tipo usuario
export type Usuario = Static<typeof UsuarioTypeSchema>;
export type UsuarioQuery = Static<typeof UsuarioQuerySchema>;
export type UsuarioPayload = Static<typeof UsuarioPayloadSchema>;
export type RecuperarPasswordBody = Static<typeof RecuperarPasswordSchema>;
export type RestablecerPasswordBody = Static<typeof RestablecerPasswordSchema>;
export type CambiarPasswordBody = Static<typeof CambiarPasswordSchema>;
export type UsuarioListado = Static<typeof UsuarioListadoSchema>;

export type MisDatos = Static<typeof MisDatosSchema>;


//Tipos para socios
export type Socio = Static<typeof SocioGetSchema>;
export type PatchSocioBody = Static<typeof SocioPatchSchema>;
export type SocioCreateBody = Static<typeof SocioCreateSchema>;
export type SocioBaja = Static<typeof SocioBajaSchema>;
export type SocioEstado = Static<typeof SocioEstadoSchema>;
export type SocioDatosPatchBody = Static<typeof SocioDatosPatchSchema>;
export type SocioDatos = Static<typeof SocioDatosSchema>;

//Tipos para entrenadores
export type EntrenadorCreateBody = Static<typeof EntrenadorCreateSchema>;
export type Entrenador = Static<typeof EntrenadorResponseSchema>;
export type EntrenadorBaja = Static<typeof EntrenadorBajaSchema>;

export type EntrenadorPatchBody = Static<typeof EntrenadorPatchSchema>;
export type SocioDelEntrenador = Static<typeof SocioDelEntrenadorSchema>;