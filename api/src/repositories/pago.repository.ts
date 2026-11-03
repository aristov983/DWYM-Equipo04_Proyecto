import { MembresiaNotFound } from "../errors/pagoErrors.ts";
import { NotFound } from "../errors/usuariosErrors.ts";
import { myPool } from "../plugins/db.ts";
import type { Pago, PagoCreateBody } from "../schemas/pago-schemas.ts";

export class PagoRepository {
  async create(id_registrador: number, data: PagoCreateBody): Promise<Pago> {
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
        fecha_pago,
        metodo,
        comentarios;
    `;

    const res = await myPool.query(consulta, [
      data.id_membresia,
      id_registrador,
      data.monto_pagado,
      data.fecha_pago ?? null,
      data.metodo ?? null,
      data.comentarios ?? null,
    ]);

    if (res.rowCount === 0) {
      throw new MembresiaNotFound("");
    }

    return res.rows[0];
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
