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
  const bucket = process.env.SUPABASE_BUCKET;

  if (!url || !clave || !bucket) {
    throw new Error(
      "Faltan variables de Supabase Storage: revisá SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY y SUPABASE_BUCKET.",
    );
  }

  return { url, clave, bucket };
}

//sube img al bucket y devuelve la url publica
export async function subirImagenDePerfil(
  idUsuario: number,
  contenido: Buffer,
  mimetype: string,
): Promise<string> {
  const { url, clave, bucket } = configuracion();

  const extension = EXTENSIONES[mimetype];

  //el uuid evita que se muestre la foto vieja desde el cache si se cambia
  const ruta = `usuario-${idUsuario}-${randomUUID()}.${extension}`;

  const respuesta = await fetch(
    `${url}/storage/v1/object/${bucket}/${ruta}`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${clave}`,
        "Content-Type": mimetype,
      },
      body: new Uint8Array(contenido),
    },
  );

  if (!respuesta.ok) {
    const detalle = await respuesta.text();
    throw new ErrorDeAlmacenamiento(
      `Supabase Storage respondió ${respuesta.status}: ${detalle}`,
    );
  }

  return `${url}/storage/v1/object/public/${bucket}/${ruta}`;
}