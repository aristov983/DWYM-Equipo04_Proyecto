import { myPool } from "../plugins/db.ts";
import type {
  Novedad,
  NovedadAdmin,
  NovedadCreateBody,
  NovedadPatchBody,
} from "../schemas/novedad-schemas.ts";

export class NovedadRepository {
  async getActivas(): Promise<Novedad[]> {
    const consulta = `
      SELECT id_novedad, titulo, contenido,
             TO_CHAR(fecha_publicacion, 'YYYY-MM-DD') AS fecha_publicacion,
             imagen_url
      FROM public.novedades
      WHERE publicada = TRUE
      ORDER BY fecha_publicacion DESC`;

    const res = await myPool.query(consulta);

    return res.rows;
  }

  async getTodas(): Promise<NovedadAdmin[]> {
    const consulta = `
      SELECT id_novedad, titulo, contenido,
             TO_CHAR(fecha_publicacion, 'YYYY-MM-DD') AS fecha_publicacion,
             publicada, imagen_url
      FROM public.novedades
      ORDER BY fecha_publicacion DESC`;

    const res = await myPool.query(consulta);

    return res.rows;
  }

  async update(
    id: number,
    datos: NovedadPatchBody,
  ): Promise<NovedadAdmin | null> {
    const campos: string[] = [];
    const valores: any[] = [];
    let contador = 1;

    if (datos.titulo !== undefined) {
      campos.push(`titulo = $${contador++}`);
      valores.push(datos.titulo);
    }

    if (datos.contenido !== undefined) {
      campos.push(`contenido = $${contador++}`);
      valores.push(datos.contenido);
    }

    if (datos.publicada !== undefined) {
      campos.push(`publicada = $${contador++}`);
      valores.push(datos.publicada);
    }

    if (datos.imagen_url !== undefined) {
      campos.push(`imagen_url = $${contador++}`);
      valores.push(datos.imagen_url);
    }

    // Si no se envió ningún campo a actualizar
    if (campos.length === 0) {
      const res = await myPool.query(
        `SELECT id_novedad, titulo, contenido,
                TO_CHAR(fecha_publicacion, 'YYYY-MM-DD') AS fecha_publicacion,
                publicada, imagen_url
         FROM public.novedades WHERE id_novedad = $1`,
        [id],
      );

      return res.rows[0] || null;
    }

    valores.push(id);
    const consulta = `
      UPDATE public.novedades 
      SET ${campos.join(", ")} 
      WHERE id_novedad = $${contador} 
      RETURNING id_novedad, titulo, contenido,
                TO_CHAR(fecha_publicacion, 'YYYY-MM-DD') AS fecha_publicacion,
                publicada, imagen_url
    `;

    const res = await myPool.query(consulta, valores);
    return res.rows[0] || null;
  }

  async create(
    datos: NovedadCreateBody,
    idAutor: number,
  ): Promise<NovedadAdmin> {
    const publicada = datos.publicada ?? true;

    const consulta = `
      INSERT INTO public.novedades (titulo, contenido, fecha_publicacion, publicada, id_autor, imagen_url)
      VALUES ($1, $2, CURRENT_DATE, $3, $4, $5)
      RETURNING id_novedad, titulo, contenido,
                TO_CHAR(fecha_publicacion, 'YYYY-MM-DD') AS fecha_publicacion,
                publicada, imagen_url
    `;

    const res = await myPool.query(consulta, [
      datos.titulo,
      datos.contenido,
      publicada,
      idAutor,
      datos.imagen_url ?? null,
    ]);

    return res.rows[0];
  }

  async delete(id: number): Promise<boolean> {
    const consulta = `DELETE FROM public.novedades WHERE id_novedad = $1`;
    const res = await myPool.query(consulta, [id]);

    return (res.rowCount ?? 0) > 0;
  }
  async getPublicadaPorId(id: number): Promise<Novedad | null> {
    const res = await myPool.query(
      `SELECT id_novedad, titulo, contenido,
            TO_CHAR(fecha_publicacion, 'YYYY-MM-DD') AS fecha_publicacion,
            imagen_url
     FROM public.novedades
     WHERE id_novedad = $1 AND publicada = TRUE`,
      [id],
    );

    return res.rows[0] || null;
  }
}

export const novedadRepository = new NovedadRepository();
/**
 * import { myPool } from "../plugins/db.ts";
 *
 * export class ExampleRepository {
 *
 *     async myMethod(myParameter: type): Promise<void>{
 *
 *     }
 * }
 *
 * export const exampleRepository = new ExampleRepository()
 */
