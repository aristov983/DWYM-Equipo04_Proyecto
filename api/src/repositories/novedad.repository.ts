import { myPool } from "../plugins/db.ts";
import type {
  Novedad,
  NovedadAdmin,
  NovedadPatchBody,
} from "../schemas/novedad-schemas.ts";

export class NovedadRepository {
  async getActivas(): Promise<Novedad[]> {
    const consulta = `SELECT titulo, contenido, fecha_publicacion FROM public.novedades WHERE publicada=TRUE`;

    const res = await myPool.query(consulta);

    return res.rows;
  }

  async getTodas(): Promise<NovedadAdmin[]> {
    const consulta = `SELECT titulo, contenido, fecha_publicacion, publicada FROM public.novedades`;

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

    // Si no se envió ningún campo a actualizar
    if (campos.length === 0) {
      const res = await myPool.query(
        `SELECT id_novedad, titulo, contenido, fecha_publicacion, publicada FROM public.novedades WHERE id_novedad = $1`,
        [id],
      );
      return res.rows[0] || null;
    }

    valores.push(id);
    const consulta = `
      UPDATE public.novedades 
      SET ${campos.join(", ")} 
      WHERE id_novedad = $${contador} 
      RETURNING id_novedad, titulo, contenido, fecha_publicacion, publicada
    `;

    const res = await myPool.query(consulta, valores);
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
