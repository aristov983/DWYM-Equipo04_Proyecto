/**
 * Modelo de usuario utilizado en el frontend a partir del schema de la api
 *
 */

export type RolUsuario = 'administrador' | 'entrenador' | 'socio';

export type EstadoUsuario = 'activo' | 'inactivo';

export type Usuario = {
  id_usuario: number;
  email: string;
  telefono: string | null;
  nombre: string;
  apellido: string;
  rol: RolUsuario;
  estado: EstadoUsuario;
  fecha_nacimiento: string | null;
  fecha_alta: string;
};
