import { randomUUID } from "node:crypto";
import { ErrorDeAlmacenamiento } from "../errors/archivoErrors.ts";

const EXTENSIONES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

export const TIPOS_PERMITIDOS = Object.keys(EXTENSIONES);

function configuracion() {
  const url = process.env.SUPABASE_URL;
  const clave = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !clave) {
    throw new Error(
      "Faltan variables de Supabase Storage: revisá SUPABASE_URL y SUPABASE_SERVICE_ROLE_KEY.",
    );
  }

  return { url, clave };
}

function bucketDe(variable: string): string {
  const bucket = process.env[variable];

  if (!bucket) {
    throw new Error(`Falta la variable ${variable} con el nombre del bucket.`);
  }

  return bucket;
}

//sube img al bucket y devuelve la url publica

async function subirImagen(
  bucket: string,
  prefijo: string,
  contenido: Buffer,
  mimetype: string,
): Promise<string> {
  const { url, clave } = configuracion();

  const extension = EXTENSIONES[mimetype];

  const ruta = `${prefijo}-${randomUUID()}.${extension}`;

  const respuesta = await fetch(`${url}/storage/v1/object/${bucket}/${ruta}`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${clave}`,
      "Content-Type": mimetype,
    },
    body: new Uint8Array(contenido),
  });

  if (!respuesta.ok) {
    const detalle = await respuesta.text();
    throw new ErrorDeAlmacenamiento(
      `Supabase Storage respondió ${respuesta.status}: ${detalle}`,
    );
  }
  return `${url}/storage/v1/object/public/${bucket}/${ruta}`;
}

export async function subirImagenDePerfil(
  idUsuario: number,
  contenido: Buffer,
  mimetype: string,
): Promise<string> {
  return subirImagen(
    bucketDe("SUPABASE_BUCKET"),
    `usuario-${idUsuario}`,
    contenido,
    mimetype,
  );
}

export function subirImagenDeNovedad(
  contenido: Buffer,
  mimetype: string,
): Promise<string> {
  return subirImagen(
    bucketDe("SUPABASE_BUCKET_NOVEDADES"),
    "novedad",
    contenido,
    mimetype,
  );
}