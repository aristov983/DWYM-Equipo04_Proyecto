/**
 * Modelo de usuario del frontend, en base al payload que se usa en el jwt de la api.
 *
 * Se usa en Auth.Service
 */
export type RolUsuario = 'administrador' | 'entrenador' | 'socio';

export type UsuarioAuth = {
  id_usuario: number;
  email: string;
  rol: RolUsuario;
};
