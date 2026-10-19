//para el admin con NovedadAdminSchema
export type Novedad = {
  id_novedad: number;
  titulo: string;
  contenido: string;
  fecha_publicacion: string;
  publicada: boolean;
};

//para cualquier usuario con NovedadPublicSchema
export type NovedadPublica = {
  titulo: string;
  contenido: string;
  fecha_publicacion: string;
};

//igual a NovedadCreateSchema
export type NovedadCreate = {
  titulo: string;
  contenido: string;
  publicada?: boolean;
};

//igual a NovedadPatchSchema
export type NovedadPatch = {
  titulo?: string;
  contenido?: string;
  publicada?: boolean;
};