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

//para socio con cuenta
export type SocioEstado = {
  id_socio: number;
  nombre: string;
  apellido: string;
  email: string;
  estado_usuario: 'activo' | 'inactivo';
  plan: string | null;
  id_membresia: number | null;
  fecha_inicio: string | null;
  fecha_vencimiento: string | null;
  precio_acordado: number | null;
  total_pagado: number;
  saldo_pendiente: number | null;
  situacion: 'Al dia' | 'Moroso';
};

export type SocioBaja = {
  id_usuario: number;
  nombre: string;
  apellido: string;
  estado: 'activo' | 'inactivo';
  membresia_cancelada: boolean;
};

//tipo nuevo para el form para reutilizarlo cuando queremos editar o crear
export type SocioFormValue = Omit<Socio, 'id_usuario' | 'fecha_alta' | 'altura_cm'> & {
  password: string;
  altura_cm: number | null;
};