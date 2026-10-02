import { myPool } from "../plugins/db.ts";
import type { Novedad, NovedadAdmin } from "../schemas/novedad-schemas.ts";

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
