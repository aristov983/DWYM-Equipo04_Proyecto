//para el admin con NovedadAdminSchema
export type Novedad = {
  id_novedad: number;
  titulo: string;
  contenido: string;
  imagen_url: string | null;
  fecha_publicacion: string;
  publicada: boolean;
};

//para cualquier usuario con NovedadPublicSchema
export type NovedadPublica = {
  id_novedad: number;
  titulo: string;
  contenido: string;
  imagen_url: string | null;
  fecha_publicacion: string;
};

//igual a NovedadCreateSchema
export type NovedadCreate = {
  titulo: string;
  contenido: string;
  imagen_url?: string | null;
  publicada?: boolean;
};

//igual a NovedadPatchSchema
export type NovedadPatch = {
  titulo?: string;
  contenido?: string;
  imagen_url?: string | null;
  publicada?: boolean;
};

export type NovedadFormValue = {
  titulo: string;
  contenido: string;
  imagen_url: string;
  publicada: boolean;
};