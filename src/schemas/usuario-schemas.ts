import { Type } from "@sinclair/typebox";
import type { Static } from "@sinclair/typebox";
import { kMaxLength } from "node:buffer";

const RolUsuario = Type.Union([
  Type.Literal("administrador"),
  Type.Literal("entrenador"),
  Type.Literal("socio"),
]);

const EstadoUsuario = Type.Union([
  Type.Literal("activo"),
  Type.Literal("inactivo"),
]);

export const UsuarioTypeSchema = Type.Object({
  id_usuario: Type.Integer(),
  email: Type.String({ minLength: 1, maxLength: 120 }),
  telefono: Type.String({ maxLength: 30 }),
  nombre: Type.String({ maxLength: 60 }),
  apellido: Type.String({ maxLength: 60 }),
  rol: RolUsuario,
  estado: EstadoUsuario,
  fecha_alta: Type.String({ maxLength: 11 }),
});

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

export type Usuario = Static<typeof UsuarioTypeSchema>;
