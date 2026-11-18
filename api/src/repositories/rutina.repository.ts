import { SocioNoAsignable } from "../errors/rutinaErrors.ts";
import { myPool } from "../plugins/db.ts";
import type {
  RutinaCreateBody,
  EjercicioDelDia,
  RutinaResumen,
  RutinaDetalle,
  AsignarRutinaBody,
  Asignacion,
} from "../schemas/rutina-schemas.ts";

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

  //editar una plantilla: reemplaza la cabecera y todos sus ejercicios
  async actualizar(
    idRutina: number,
    idEntrenador: number | null,
    data: RutinaCreateBody,
  ) {
    const client = await myPool.connect();

    try {
      await client.query("BEGIN");

      // idEntrenador null = administrador (puede editar cualquiera)
      const rutinaResult = await client.query(
        `
        UPDATE public.rutinas
           SET nombre = $3,
               descripcion = $4
         WHERE id_rutina = $1
           AND ($2::int IS NULL OR id_entrenador = $2)
        RETURNING
          id_rutina,
          id_entrenador,
          nombre,
          descripcion,
          es_plantilla,
          fecha_creacion;
        `,
        [idRutina, idEntrenador, data.nombre, data.descripcion ?? null],
      );

      if (rutinaResult.rowCount === 0) {
        await client.query("ROLLBACK");
        return null;
      }

      // Borramos los ejercicios anteriores y cargamos los nuevos.
      await client.query(
        `DELETE FROM public.rutina_detalle WHERE id_rutina = $1;`,
        [idRutina],
      );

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
            idRutina,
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

      return rutinaResult.rows[0];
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

  //listado de plantillas del entrenador
  async listarPorEntrenador(idEntrenador: number): Promise<RutinaResumen[]> {
    const consulta = `
      SELECT
        r.id_rutina,
        r.nombre,
        r.descripcion,
        r.fecha_creacion,
        (SELECT COUNT(*)::int
           FROM public.rutina_detalle d
          WHERE d.id_rutina = r.id_rutina)                   AS ejercicios,
        (SELECT COUNT(DISTINCT d.dia_semana)::int
           FROM public.rutina_detalle d
          WHERE d.id_rutina = r.id_rutina)                   AS dias,
        (SELECT COUNT(*)::int
           FROM public.rutinas_asignadas a
           JOIN public.usuarios s ON s.id_usuario = a.id_socio
          WHERE a.id_rutina = r.id_rutina
            AND a.activa
            AND (a.fecha_fin IS NULL OR a.fecha_fin >= CURRENT_DATE)
            AND s.estado = 'activo')                         AS asignaciones
      FROM public.rutinas r
      WHERE r.id_entrenador = $1
      ORDER BY r.fecha_creacion DESC;
    `;

    const res = await myPool.query(consulta, [idEntrenador]);

    return res.rows;
  }

  //detalle de una plantilla
  async obtenerPorId(
    idRutina: number,
    idEntrenador: number,
  ): Promise<RutinaDetalle | null> {
    const cabeceraRes = await myPool.query(
      `
      SELECT id_rutina, nombre, descripcion, fecha_creacion
        FROM public.rutinas
       WHERE id_rutina = $1 AND id_entrenador = $2;
      `,
      [idRutina, idEntrenador],
    );

    if (cabeceraRes.rowCount === 0) return null;

    const ejerciciosRes = await myPool.query(
      `
      SELECT
        d.id_detalle,
        d.dia_semana,
        d.orden,
        d.id_ejercicio,
        e.nombre        AS ejercicio,
        e.parte_cuerpo,
        e.equipamiento,
        e.gif_url,
        d.series,
        d.repeticiones,
        d.descanso_segundos,
        d.observaciones
      FROM public.rutina_detalle d
      JOIN public.ejercicios e ON e.id_ejercicio = d.id_ejercicio
      WHERE d.id_rutina = $1
      ORDER BY d.dia_semana, d.orden;
      `,
      [idRutina],
    );

    return {
      ...cabeceraRes.rows[0],
      ejercicios: ejerciciosRes.rows,
    };
  }

  //asignacion de rutinda de un entrenador
  async asignar(
    idRutina: number,
    idEntrenador: number,
    data: AsignarRutinaBody,
  ): Promise<Asignacion | null> {
    const client = await myPool.connect();

    try {
      await client.query("BEGIN");

      // la rutina tiene que ser de este entrenador.
      const rutinaRes = await client.query(
        `SELECT 1 FROM public.rutinas
          WHERE id_rutina = $1 AND id_entrenador = $2;`,
        [idRutina, idEntrenador],
      );

      if (rutinaRes.rowCount === 0) {
        await client.query("ROLLBACK");
        return null;
      }

      // tiene que ser un socio activo.
      const socioRes = await client.query(
        `SELECT 1 FROM public.usuarios
          WHERE id_usuario = $1 AND rol = 'socio' AND estado = 'activo';`,
        [data.id_socio],
      );

      if (socioRes.rowCount === 0) {
        await client.query("ROLLBACK");
        throw new SocioNoAsignable();
      }

      await client.query(
        `UPDATE public.rutinas_asignadas
            SET activa = FALSE, fecha_fin = CURRENT_DATE
          WHERE id_socio = $1 AND activa;`,
        [data.id_socio],
      );

      const asignacionRes = await client.query(
        `
        INSERT INTO public.rutinas_asignadas (
          id_rutina, id_socio, id_entrenador, fecha_fin
        )
        VALUES ($1, $2, $3, $4)
        RETURNING
          id_asignacion,
          id_rutina,
          id_socio,
          id_entrenador,
          TO_CHAR(fecha_asignacion, 'YYYY-MM-DD') AS fecha_asignacion,
          TO_CHAR(fecha_fin, 'YYYY-MM-DD')        AS fecha_fin,
          activa;
        `,
        [idRutina, data.id_socio, idEntrenador, data.fecha_fin ?? null],
      );

      await client.query("COMMIT");

      return asignacionRes.rows[0];
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    } finally {
      client.release();
    }
  }

  //desvincular una rutina asignada
  async desvincular(
    idAsignacion: number,
    idEntrenador: number,
  ): Promise<Asignacion | null> {
    const res = await myPool.query(
      `
      UPDATE public.rutinas_asignadas
         SET activa = FALSE, fecha_fin = CURRENT_DATE
       WHERE id_asignacion = $1
         AND id_entrenador = $2
         AND activa
      RETURNING
        id_asignacion,
        id_rutina,
        id_socio,
        id_entrenador,
        TO_CHAR(fecha_asignacion, 'YYYY-MM-DD') AS fecha_asignacion,
        TO_CHAR(fecha_fin, 'YYYY-MM-DD')        AS fecha_fin,
        activa;
      `,
      [idAsignacion, idEntrenador],
    );

    return res.rows[0] ?? null;
  }

  //eliminar una plantilla de rutina
  // Solo bloquean las asignaciones ACTIVAS. Las que ya se desvincularon (activa = FALSE)
  // quedan como historial en rutinas_asignadas: no deben impedir el borrado, pero hay que
  // borrarlas antes porque si no la FK hacia rutinas rechaza el DELETE.
  async eliminar(
    idRutina: number,
    idEntrenador: number | null,
  ): Promise<"eliminada" | "no-existe" | "tiene-asignaciones"> {
    const client = await myPool.connect();

    try {
      await client.query("BEGIN");

      // FOR UPDATE bloquea la rutina mientras dura la transaccion, asi nadie la asigna
      // entre el chequeo y el borrado.
      const rutinaRes = await client.query(
        `SELECT 1 FROM public.rutinas
          WHERE id_rutina = $1
            AND ($2::int IS NULL OR id_entrenador = $2)
          FOR UPDATE;`,
        [idRutina, idEntrenador],
      );

      if (rutinaRes.rowCount === 0) {
        await client.query("ROLLBACK");
        return "no-existe";
      }

      // Vigente = activa, sin vencer y de un socio que sigue activo. Asignaciones que
      // quedaron con activa = TRUE pero ya vencieron o son de socios dados de baja
      // (datos viejos) no cuentan.
      const activasRes = await client.query<{ activas: number }>(
        `SELECT COUNT(*)::int AS activas
           FROM public.rutinas_asignadas ra
           JOIN public.usuarios s ON s.id_usuario = ra.id_socio
          WHERE ra.id_rutina = $1
            AND ra.activa
            AND (ra.fecha_fin IS NULL OR ra.fecha_fin >= CURRENT_DATE)
            AND s.estado = 'activo';`,
        [idRutina],
      );

      if (activasRes.rows[0]!.activas > 0) {
        await client.query("ROLLBACK");
        return "tiene-asignaciones";
      }

      // historial de asignaciones pasadas de esta rutina
      await client.query(
        `DELETE FROM public.rutinas_asignadas WHERE id_rutina = $1;`,
        [idRutina],
      );

      // rutina_detalle se borra solo (ON DELETE CASCADE).
      await client.query(`DELETE FROM public.rutinas WHERE id_rutina = $1;`, [
        idRutina,
      ]);

      await client.query("COMMIT");
      return "eliminada";
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    } finally {
      client.release();
    }
  }
}

export const rutinaRepository = new RutinaRepository();
