// igual a EntrenadorResponseSchema
export type Entrenador = {
  id_usuario: number;
  email: string;
  telefono: string | null;
  nombre: string;
  apellido: string;
  rol: 'entrenador';
  estado: 'activo' | 'inactivo';
  fecha_alta: string;
};

// igual a EntrenadorCreateSchema
export type EntrenadorCreate = {
  email: string;
  telefono?: string;
  password: string;
  nombre: string;
  apellido: string;
};