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

//el GET /usuarios tenia total en UsuarioListadoSchema
export type UsuarioListado = {
  total: number;
  usuarios: Usuario[];
};

//mis datos
export type MisDatos = {
  id_usuario: number;
  nombre: string;
  apellido: string;
  email: string;
  telefono: string | null;
};