import type { PoolClient } from "pg";
import {
  MembresiaNotFound,
  MembresiaYaPaga,
  PagoExcedeSaldo,
  PlanNoRenovable,
  SocioSinMembresiaActiva,
} from "../errors/pagoErrors.ts";
import { NotFound } from "../errors/usuariosErrors.ts";
import { myPool } from "../plugins/db.ts";
import type {
  Pago,
  PagoCreateBody,
  PagoListado,
  PagoQuery,
} from "../schemas/pago-schemas.ts";

// Estado que recibe una membresía vencida cuando se renueva. Si el enum estado_membresia
// tiene un valor 'vencida', conviene usar ese en lugar de 'cancelada'.
const ESTADO_MEMBRESIA_RENOVADA = "cancelada";

export class PagoRepository {
  // Devuelve la membresía activa del socio. Si no tiene, distingue si el socio
  // no existe (404) o si existe pero no tiene membresía activa (409).
  private async getMembresiaActivaDeSocio(
    client: PoolClient,
    idSocio: number,
  ): Promise<number> {
    const activa = await client.query(
      `SELECT id_membresia
       FROM public.membresias
       WHERE id_socio = $1 AND estado = 'activa'
       ORDER BY fecha_inicio DESC, id_membresia DESC
       LIMIT 1;`,
      [idSocio],
    );

    if (activa.rowCount === 0) {
      const socio = await client.query(
        `SELECT 1 FROM public.usuarios WHERE id_usuario = $1 AND rol = 'socio';`,
        [idSocio],
      );

      if (socio.rowCount === 0) throw new NotFound();
      throw new SocioSinMembresiaActiva();
    }

    return activa.rows[0].id_membresia;
  }

  // Si la membresía venció y no tiene deuda, se renueva: la vencida se cierra y se crea
  // una nueva con el mismo plan (precio actual, vence hoy + dias_duracion). El pago va a
  // la nueva y el socio vuelve a quedar "Al dia".
  // Si la membresía vencida todavía tiene saldo pendiente, NO se renueva: el pago se
  // imputa a esa deuda primero, para que no se pierda.
  private async resolverMembresiaParaPago(
    client: PoolClient,
    idMembresia: number,
  ): Promise<number> {
    const res = await client.query(
      `SELECT
         m.id_membresia,
         m.id_socio,
         m.id_plan,
         (m.fecha_vencimiento < CURRENT_DATE) AS vencida,
         m.precio_acordado - COALESCE(
           (SELECT SUM(p.monto_pagado) FROM public.pagos p
             WHERE p.id_membresia = m.id_membresia), 0
         ) AS saldo_pendiente,
         pl.activo AS plan_activo
       FROM public.membresias m
       JOIN public.planes pl ON pl.id_plan = m.id_plan
       WHERE m.id_membresia = $1 AND m.estado = 'activa'
       FOR UPDATE OF m;`,
      [idMembresia],
    );

    if (res.rowCount === 0) throw new MembresiaNotFound();

    const m = res.rows[0];

    if (!m.vencida || Number(m.saldo_pendiente) > 0) {
      return m.id_membresia;
    }

    if (!m.plan_activo) throw new PlanNoRenovable();

    return this.renovar(client, m.id_membresia, m.id_socio, m.id_plan);
  }

  // Cierra la membresía vencida y crea una nueva con el mismo plan (precio actual,
  // vence hoy + dias_duracion). Devuelve el id de la nueva.
  private async renovar(
    client: PoolClient,
    idMembresia: number,
    idSocio: number,
    idPlan: number,
  ): Promise<number> {
    await client.query(
      `UPDATE public.membresias SET estado = $2 WHERE id_membresia = $1;`,
      [idMembresia, ESTADO_MEMBRESIA_RENOVADA],
    );

    const nueva = await client.query(
      `INSERT INTO public.membresias (id_socio, id_plan, fecha_vencimiento, precio_acordado)
       SELECT $1, id_plan, CURRENT_DATE + dias_duracion, precio
       FROM public.planes
       WHERE id_plan = $2
       RETURNING id_membresia;`,
      [idSocio, idPlan],
    );

    return nueva.rows[0].id_membresia;
  }

  // Si el pago termino de saldar una membresía que ya estaba vencida, se renueva en el
  // momento. Si no, quedaria "saldo $0" pero "Moroso", porque vw_estado_socios marca
  // moroso a toda membresía vencida: el socio pago lo viejo pero no el periodo actual.
  // Con la renovacion pasa a deber el periodo nuevo, que es lo real.
  // Si el plan ya no esta activo no se puede renovar: queda vencida y el admin le
  // asigna un plan nuevo.
  private async renovarSiQuedoSaldada(
    client: PoolClient,
    idMembresia: number,
  ): Promise<void> {
    const res = await client.query(
      `SELECT
         m.id_socio,
         m.id_plan,
         (m.fecha_vencimiento < CURRENT_DATE) AS vencida,
         m.precio_acordado - COALESCE(
           (SELECT SUM(p.monto_pagado) FROM public.pagos p
             WHERE p.id_membresia = m.id_membresia), 0
         ) AS saldo_pendiente,
         pl.activo AS plan_activo
       FROM public.membresias m
       JOIN public.planes pl ON pl.id_plan = m.id_plan
       WHERE m.id_membresia = $1;`,
      [idMembresia],
    );

    const m = res.rows[0];
    if (!m || !m.vencida || Number(m.saldo_pendiente) > 0 || !m.plan_activo)
      return;

    await this.renovar(client, idMembresia, m.id_socio, m.id_plan);
  }

  async create(id_registrador: number, data: PagoCreateBody): Promise<Pago> {
    const client = await myPool.connect();

    try {
      await client.query("BEGIN");

      // Por id_membresia se usa tal cual; por id_socio se busca su membresía activa.
      const idOriginal =
        data.id_membresia ??
        (await this.getMembresiaActivaDeSocio(client, data.id_socio as number));

      const idMembresia = await this.resolverMembresiaParaPago(
        client,
        idOriginal,
      );

      // No se admiten pagos con saldo a favor: el monto no puede superar lo que se debe.
      // Se calcula sobre la membresia ya resuelta (si se acaba de renovar, es el precio
      // completo del plan). Si falla, el ROLLBACK deshace tambien la renovacion.
      const saldoRes = await client.query<{ saldo: string }>(
        `SELECT m.precio_acordado - COALESCE(
                  (SELECT SUM(p.monto_pagado) FROM public.pagos p
                    WHERE p.id_membresia = m.id_membresia), 0
                ) AS saldo
           FROM public.membresias m
          WHERE m.id_membresia = $1;`,
        [idMembresia],
      );
      // en centavos para no comparar floats
      const saldoCent = Math.round(Number(saldoRes.rows[0]!.saldo) * 100);
      const montoCent = Math.round(data.monto_pagado * 100);

      if (saldoCent <= 0) throw new MembresiaYaPaga();
      if (montoCent > saldoCent) {
        throw new PagoExcedeSaldo(
          (montoCent / 100).toFixed(2),
          (saldoCent / 100).toFixed(2),
        );
      }

      const res = await client.query(
        `INSERT INTO public.pagos (
           id_membresia,
           id_registrador,
           monto_pagado,
           fecha_pago,
           metodo,
           comentarios
         )
         VALUES (
           $1,
           $2,
           $3,
           COALESCE($4::date, CURRENT_DATE),
           COALESCE($5::metodo_pago, 'efectivo'),
           $6
         )
         RETURNING
           id_pago,
           id_membresia,
           id_registrador,
           monto_pagado::float AS monto_pagado,
           TO_CHAR(fecha_pago, 'YYYY-MM-DD') AS fecha_pago,
           metodo,
           comentarios;`,
        [
          idMembresia,
          id_registrador,
          data.monto_pagado,
          data.fecha_pago ?? null,
          data.metodo ?? null,
          data.comentarios ?? null,
        ],
      );

      await this.renovarSiQuedoSaldada(client, idMembresia);

      await client.query("COMMIT");

      return res.rows[0];
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    } finally {
      client.release();
    }
  }

  async getAll(filtros: PagoQuery): Promise<PagoListado> {
    const { page, limit } = filtros;

    const condiciones: string[] = [];
    const valores: unknown[] = [];

    // Guarda el valor y devuelve su placeholder ($1, $2...). Los valores del usuario
    // SIEMPRE viajan como parámetros: nunca se concatenan dentro del SQL.
    const param = (valor: unknown): string => {
      valores.push(valor);
      return `$${valores.length}`;
    };

    if (filtros.id_membresia !== undefined) {
      condiciones.push(`p.id_membresia = ${param(filtros.id_membresia)}`);
    }
    if (filtros.id_socio !== undefined) {
      condiciones.push(`m.id_socio = ${param(filtros.id_socio)}`);
    }
    if (filtros.fecha_desde) {
      condiciones.push(`p.fecha_pago >= ${param(filtros.fecha_desde)}::date`);
    }
    if (filtros.fecha_hasta) {
      condiciones.push(`p.fecha_pago <= ${param(filtros.fecha_hasta)}::date`);
    }

    const where = condiciones.length
      ? `WHERE ${condiciones.join(" AND ")}`
      : "";

    // El conteo usa solo los parámetros de los filtros (antes de agregar limit/offset).
    const valoresConteo = [...valores];
    const limitSql = param(limit);
    const offsetSql = param((page - 1) * limit);

    // Se une con membresias porque el filtro por id_socio vive ahí.
    const consultaConteo = `
      SELECT
        COUNT(*)::int AS total,
        COALESCE(SUM(p.monto_pagado), 0)::float AS monto_total
      FROM public.pagos p
      JOIN public.membresias m ON m.id_membresia = p.id_membresia
      ${where}
    `;

    const consultaPagina = [
      "SELECT",
      "p.id_pago, p.id_membresia, m.id_socio,",
      "u.nombre AS nombre_socio, u.apellido AS apellido_socio,",
      "pl.nombre AS plan,",
      "p.id_registrador,",
      "p.monto_pagado::float AS monto_pagado,",
      "TO_CHAR(p.fecha_pago, 'YYYY-MM-DD') AS fecha_pago,",
      "p.metodo, p.comentarios",
      "FROM public.pagos p",
      "JOIN public.membresias m ON m.id_membresia = p.id_membresia",
      "JOIN public.usuarios u ON u.id_usuario = m.id_socio",
      "JOIN public.planes pl ON pl.id_plan = m.id_plan",
      where,
      // Desempate fijo: sin id_pago, la paginación puede repetir o saltear filas.
      "ORDER BY p.fecha_pago DESC, p.id_pago DESC",
      `LIMIT ${limitSql} OFFSET ${offsetSql}`,
    ].join(" ");

    const [conteo, pagina] = await Promise.all([
      myPool.query(consultaConteo, valoresConteo),
      myPool.query(consultaPagina, valores),
    ]);

    const total: number = conteo.rows[0].total;

    return {
      total,
      monto_total: conteo.rows[0].monto_total,
      page,
      limit,
      last_page: Math.max(1, Math.ceil(total / limit)),
      pagos: pagina.rows,
    };
  }

  async getMiEstadoDeCuenta(idSocio: number) {
    const consultaEstado = `
    SELECT
      id_membresia,
      plan,
      TO_CHAR(fecha_inicio, 'YYYY-MM-DD')      AS fecha_inicio,
      TO_CHAR(fecha_vencimiento, 'YYYY-MM-DD') AS fecha_vencimiento,
      precio_acordado::float AS precio_acordado,
      total_pagado::float    AS total_pagado,
      saldo_pendiente::float AS saldo_pendiente,
      situacion
    FROM public.vw_estado_socios
    WHERE id_socio = $1;
  `;

    const estado = await myPool.query(consultaEstado, [idSocio]);

    //la vista solo tiene socios: si no esta, no es socio
    if (estado.rowCount === 0) throw new NotFound();

    const membresia = estado.rows[0];

    const consultaPagos = `
    SELECT
      id_pago,
      monto_pagado::float AS monto_pagado,
      TO_CHAR(fecha_pago, 'YYYY-MM-DD') AS fecha_pago,
      metodo,
      comentarios
    FROM public.pagos
    WHERE id_membresia = $1
    ORDER BY fecha_pago DESC, id_pago DESC;
  `;

    const pagos = membresia.id_membresia
      ? (await myPool.query(consultaPagos, [membresia.id_membresia])).rows
      : [];

    return { ...membresia, pagos };
  }
}

export const pagoRepository = new PagoRepository();
