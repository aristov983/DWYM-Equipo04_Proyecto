/**
 * Modelo utilizado en el frontend para los formularios de login y auth.service.ts
 *
 * respeta el schema de la api
 */

export type Login = {
  email: string;
  password: string;
};

export type LoginResponse = {
  token: string;
};

export type CambiarPassword = {
  password_actual: string;
  password_nueva: string;
};