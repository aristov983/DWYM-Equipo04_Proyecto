import { myPool } from "../plugins/db.ts";
import type { RutinaCreateBody } from "../schemas/rutina-schemas.ts";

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
}

export const rutinaRepository = new RutinaRepository();
