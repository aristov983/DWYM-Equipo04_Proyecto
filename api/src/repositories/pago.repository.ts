import { MembresiaNotFound } from "../errors/pagoErrors.ts";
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
        COALESCE($4, CURRENT_DATE),
        COALESCE($5, 'efectivo'),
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
}

export const pagoRepository = new PagoRepository();
