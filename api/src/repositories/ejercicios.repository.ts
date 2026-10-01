import { myPool } from "../plugins/db.ts";
import type {
  EjercicioQuery,
  EjercicioResumen,
} from "../schemas/ejercicio-schemas.ts";

export class EjercicioRepository {
  async search(query: EjercicioQuery): Promise<EjercicioResumen[]> {
    const conditions: string[] = [];
    const values: any[] = [];

    if (query.q) {
      values.push(`%${query.q}%`);
      conditions.push(`nombre ILIKE $${values.length}`);
    }

    if (query.parte_cuerpo) {
      values.push(query.parte_cuerpo);
      conditions.push(`parte_cuerpo = $${values.length}`);
    }

    if (query.equipamiento) {
      values.push(query.equipamiento);
      conditions.push(`equipamiento = $${values.length}`);
    }

    values.push(query.limit ?? 20);
    values.push(query.offset ?? 0);

    const whereClause =
      conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

    const sql = `
      SELECT 
        id_ejercicio, 
        nombre, 
        parte_cuerpo, 
        musculo_objetivo, 
        equipamiento, 
        gif_url 
      FROM ejercicios 
      ${whereClause}
      ORDER BY nombre ASC 
      LIMIT $${values.length - 1} OFFSET $${values.length}
    `;

    const res = await myPool.query(sql, values);

    return res.rows;
  }
}

export const ejercicioRepository = new EjercicioRepository();
