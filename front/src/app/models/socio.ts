//en base a SocioGetSchema
export type Socio = {
  id_usuario: number;
  nombre: string;
  apellido: string;
  email: string;
  telefono: string;
  estado: 'activo' | 'inactivo';
  fecha_alta: string;
  fecha_nacimiento: string;
  altura_cm: number;
  objetivo: string;
  observaciones: string;
};

//en base a SocioCreateSchema
export type SocioCreate = {
  email: string;
  telefono?: string;
  password: string;
  nombre: string;
  apellido: string;
  info_deportiva?: {
    fecha_nacimiento?: string;
    altura_cm?: number;
    objetivo?: string;
    observaciones?: string;
  };
};

//para patch todos los campos opcionales
export type SocioPatch = {
  nombre?: string;
  apellido?: string;
  email?: string;
  telefono?: string;
  estado?: 'activo' | 'inactivo';
};