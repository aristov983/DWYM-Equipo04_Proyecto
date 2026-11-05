import {
  MembresiaNotFound,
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

export class PagoRepository {
  // Devuelve la membresía activa del socio. Si no tiene, distingue si el socio
  // no existe (404) o si existe pero no tiene membresía activa (409).
  private async getMembresiaActivaDeSocio(idSocio: number): Promise<number> {
    const activa = await myPool.query(
      `SELECT id_membresia
       FROM public.membresias
       WHERE id_socio = $1 AND estado = 'activa';`,
      [idSocio],
    );

    if (activa.rowCount === 0) {
      const socio = await myPool.query(
        `SELECT 1 FROM public.usuarios WHERE id_usuario = $1 AND rol = 'socio';`,
        [idSocio],
      );

      if (socio.rowCount === 0) throw new NotFound();
      throw new SocioSinMembresiaActiva();
    }

    return activa.rows[0].id_membresia;
  }

  async create(id_registrador: number, data: PagoCreateBody): Promise<Pago> {
    // Por id_membresia se usa tal cual; por id_socio se busca su membresía activa.
    const idMembresia =
      data.id_membresia ??
      (await this.getMembresiaActivaDeSocio(data.id_socio as number));

    const consulta = `
      INSERT INTO public.pagos (
        id_membresia,
        id_registrador,
        monto_pagado,
        fecha_pago,
        metodo,
        comentarios
      )
      SELECT
        $1,
        $2,
        $3,
        COALESCE($4::date, CURRENT_DATE),
        COALESCE($5::metodo_pago, 'efectivo'),
        $6
      WHERE EXISTS (
        SELECT 1 FROM public.membresias WHERE id_membresia = $1
      )
      RETURNING
        id_pago,
        id_membresia,
        id_registrador,
        monto_pagado::float AS monto_pagado,
        TO_CHAR(fecha_pago, 'YYYY-MM-DD') AS fecha_pago,
        metodo,
        comentarios;
    `;

    const res = await myPool.query(consulta, [
      idMembresia,
      id_registrador,
      data.monto_pagado,
      data.fecha_pago ?? null,
      data.metodo ?? null,
      data.comentarios ?? null,
    ]);

    if (res.rowCount === 0) {
      throw new MembresiaNotFound();
    }

    return res.rows[0];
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
