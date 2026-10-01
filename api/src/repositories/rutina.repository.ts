import { myPool } from "../plugins/db.ts";
import type { RutinaCreateBody, EjercicioDelDia } from "../schemas/rutina-schemas.ts";

export class RutinaRepository {
  async create(idEntrenador: number, data: RutinaCreateBody) {
    const client = await myPool.connect();

    try {
      await client.query("BEGIN");

      //Insertamos la "cabecera" de la rutina (la información general).
      const rutinaResult = await client.query(
        `
                INSERT INTO public.rutinas (
                id_entrenador,
                nombre,
                descripcion,
                es_plantilla
                )
                VALUES ($1, $2, $3, TRUE)
                RETURNING
                id_rutina,
                id_entrenador,
                nombre,
                descripcion,
                es_plantilla,
                fecha_creacion;
                `,
        [idEntrenador, data.nombre, data.descripcion ?? null],
      );

      // Guardamos la fila creada en una variable para usar su ID.
      const rutina = rutinaResult.rows[0];

      // Recorremos el arreglo de ejercicios (detalles) que envió el usuario.
      for (const detalle of data.detalles) {
        await client.query(
          `
                    INSERT INTO public.rutina_detalle (
                        id_rutina,
                        id_ejercicio,
                        dia_semana,
                        orden,
                        series,
                        repeticiones,
                        descanso_segundos,
                        observaciones
                    )
                    VALUES ($1, $2, $3, $4, $5, $6, $7, $8);
                    `,
          [
            rutina.id_rutina, // Usamos el ID de la rutina que acabamos de crear arriba
            detalle.id_ejercicio,
            detalle.dia_semana,
            detalle.orden,
            detalle.series,
            detalle.repeticiones,
            detalle.descanso_segundos ?? null,
            detalle.observaciones ?? null,
          ],
        );
      }

      await client.query("COMMIT");

      return rutina;
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    } finally {
      client.release();
    }
  }

  async obtenerEjerciciosDelDia(
    idSocio: number,
    diaSemana?: number,
  ): Promise<EjercicioDelDia[]> {
    const consulta = `
      SELECT
        id_asignacion,
        id_rutina,
        rutina,
        dia_semana,
        orden,
        id_ejercicio,
        ejercicio,
        parte_cuerpo,
        equipamiento,
        gif_url,
        series,
        repeticiones,
        descanso_segundos,
        observaciones
      FROM public.vw_rutinas_activas_socio
      WHERE id_socio = $1
        AND dia_semana = COALESCE($2, EXTRACT(ISODOW FROM CURRENT_DATE)::smallint)
      ORDER BY orden;
    `;

    const res = await myPool.query(consulta, [idSocio, diaSemana ?? null]);

    return res.rows;
  }
}

export const rutinaRepository = new RutinaRepository();
