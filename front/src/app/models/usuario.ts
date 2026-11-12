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
  altura_cm: number | null;
  objetivo: string | null;
  foto_url: string | null;
};

//el GET /usuarios devuelve el listado paginado (UsuarioListadoSchema en la api)
//total = cantidad de usuarios que cumplen los filtros (no solo los de esta página)
export type UsuarioListado = {
  total: number;
  page: number;
  limit: number;
  last_page: number;
  usuarios: Usuario[];
};

//columnas por las que la api permite ordenar GET /usuarios
export type OrdenarUsuarioPor =
  | 'id_usuario'
  | 'nombre'
  | 'apellido'
  | 'email'
  | 'rol'
  | 'estado'
  | 'fecha_nacimiento'
  | 'fecha_alta';

export type OrdenUsuario = 'asc' | 'desc';

//parametros de query de GET /usuarios (UsuarioQuerySchema en la api), todos opcionales
export type UsuarioFiltros = {
  page?: number;
  limit?: number;
  nombre?: string;
  apellido?: string;
  rol?: RolUsuario;
  estado?: EstadoUsuario;
  fecha_nacimiento_desde?: string;
  fecha_nacimiento_hasta?: string;
  fecha_alta_desde?: string;
  fecha_alta_hasta?: string;
  ordenar_por?: OrdenarUsuarioPor;
  orden?: OrdenUsuario;
};

//mis datos
export type MisDatos = {
  id_usuario: number;
  nombre: string;
  apellido: string;
  email: string;
  telefono: string | null;
  fecha_nacimiento: string | null;
  altura_cm: number | null;
  objetivo: string | null;
};

export type SocioDelEntrenador = {
  id_usuario: number;
  nombre: string;
  apellido: string;
  email: string;
  id_asignacion: number | null;
  id_rutina: number | null;
  rutina: string | null;
  fecha_asignacion: string | null;
};