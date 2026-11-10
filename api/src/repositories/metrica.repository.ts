import { myPool } from "../plugins/db.ts";
import type { Metrica, MetricaCreateBody } from "../schemas/metrica-schemas.ts";

export class MetricaRepository {
  async listarPorSocio(idSocio: number, limite = 50): Promise<Metrica[]> {
    const consulta = `
      SELECT
        id_metrica,
        id_socio,
        id_entrenador,
        TO_CHAR(fecha, 'YYYY-MM-DD') AS fecha,
        peso_kg::float   AS peso_kg,
        altura_cm::float AS altura_cm,
        observaciones
      FROM public.metricas_socio
      WHERE id_socio = $1
      ORDER BY fecha DESC
      LIMIT $2;
    `;

    const res = await myPool.query(consulta, [idSocio, limite]);

    return res.rows;
  }

  // la tabla tiene UNIQUE si ya hay una medicion de ese dia la actualizamos en vez de fallar. coalesce para lo que no vino en el body
  async registrar(
    idSocio: number,
    idEntrenador: number | null,
    data: MetricaCreateBody,
  ): Promise<Metrica> {
    const consulta = `
      INSERT INTO public.metricas_socio (
        id_socio, id_entrenador, fecha, peso_kg, altura_cm, observaciones
      )
      VALUES ($1, $2, COALESCE($3::date, CURRENT_DATE), $4, $5, $6)
      ON CONFLICT (id_socio, fecha) DO UPDATE SET
        id_entrenador = COALESCE(EXCLUDED.id_entrenador, metricas_socio.id_entrenador),
        peso_kg       = COALESCE(EXCLUDED.peso_kg,       metricas_socio.peso_kg),
        altura_cm     = COALESCE(EXCLUDED.altura_cm,     metricas_socio.altura_cm),
        observaciones = COALESCE(EXCLUDED.observaciones, metricas_socio.observaciones)
      RETURNING
        id_metrica,
        id_socio,
        id_entrenador,
        TO_CHAR(fecha, 'YYYY-MM-DD') AS fecha,
        peso_kg::float   AS peso_kg,
        altura_cm::float AS altura_cm,
        observaciones;
    `;

    const res = await myPool.query(consulta, [
      idSocio,
      idEntrenador,
      data.fecha ?? null,
      data.peso_kg ?? null,
      data.altura_cm ?? null,
      data.observaciones ?? null,
    ]);

    return res.rows[0];
  }
}

export const metricaRepository = new MetricaRepository();