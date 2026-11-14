import { PlanNotFound } from "../errors/planErrors.ts";
import { myPool } from "../plugins/db.ts";
import type {
  Plan,
  PlanCreateBody,
  PlanPatch,
} from "../schemas/plan-schemas.ts";

export class PlanRepository {
  async create(data: PlanCreateBody): Promise<Plan> {
    const consulta = `
      INSERT INTO public.planes (
        nombre,
        descripcion,
        precio,
        dias_duracion,
        activo
      )
      VALUES (
        $1,
        $2,
        $3,
        $4,
        $5
      )
      RETURNING
        id_plan,
        nombre,
        descripcion,
        precio::float AS precio,
        dias_duracion,
        activo;
    `;

    const res = await myPool.query(consulta, [
      data.nombre,
      data.descripcion ?? null,
      data.precio,
      data.dias_duracion,
      data.activo ?? true,
    ]);

    return res.rows[0];
  }

  async getAll(soloActivos?: boolean): Promise<Plan[]> {
    const consulta = `
    SELECT
      id_plan,
      nombre,
      descripcion,
      precio::float AS precio,
      dias_duracion,
      activo
    FROM public.planes
    WHERE ($1::boolean IS NULL OR activo = $1)
    ORDER BY activo DESC, precio;
  `;

    const res = await myPool.query(consulta, [soloActivos ?? null]);

    return res.rows;
  }

  async getById(id: number): Promise<Plan> {
    const consulta = `SELECT
      id_plan,
      nombre,
      descripcion,
      precio::float AS precio,
      dias_duracion,
      activo FROM public.planes WHERE id_plan = $1 `;

    const res = await myPool.query(consulta, [id]);

    return res.rows[0];
  }

  // Asocia un plan al socio. Si ya tenía una membresía activa, se cancela en la misma
  // transacción: un socio tiene como máximo UNA membresía activa. Si no, los pagos podían
  // ir a una membresía y la vista mostrar la otra (que seguía figurando como morosa).
  async asociate(id_socio: number, id_plan: number): Promise<boolean> {
    const client = await myPool.connect();

    try {
      await client.query("BEGIN");

      const plan = await client.query(
        `SELECT id_plan, dias_duracion, precio
           FROM public.planes
          WHERE id_plan = $1 AND activo = TRUE`,
        [id_plan],
      );

      if (plan.rowCount === 0) {
        throw new PlanNotFound("");
      }

      await client.query(
        `UPDATE public.membresias
            SET estado = 'cancelada'
          WHERE id_socio = $1 AND estado = 'activa'`,
        [id_socio],
      );

      await client.query(
        `INSERT INTO public.membresias (id_socio, id_plan, fecha_vencimiento, precio_acordado)
         VALUES ($1, $2, CURRENT_DATE + $3::int, $4)`,
        [id_socio, id_plan, plan.rows[0].dias_duracion, plan.rows[0].precio],
      );

      await client.query("COMMIT");
      return true;
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    } finally {
      client.release();
    }
  }

  async update(id_plan: number, datos: PlanPatch): Promise<boolean> {
    const consulta = `UPDATE public.planes SET nombre=COALESCE($1, nombre), descripcion=COALESCE($2, descripcion), precio=COALESCE($3, precio), dias_duracion=COALESCE($4, dias_duracion), activo=COALESCE($5, activo) WHERE id_plan=$6`;

    const res = await myPool.query(consulta, [
      datos.nombre ?? null,
      datos.descripcion ?? null,
      datos.precio ?? null,
      datos.dias_duracion ?? null,
      datos.activo ?? null,
      id_plan,
    ]);

    if (res.rowCount === 0) {
      throw new PlanNotFound("");
    }

    return true;
  }

  async cancelarMembresia(id_socio: number): Promise<boolean> {
    const consulta = `
      UPDATE membresias 
      SET estado = 'cancelada' 
      WHERE id_socio = $1 AND estado = 'activa'
      RETURNING id_membresia;
    `;

    const res = await myPool.query(consulta, [id_socio]);

    // Si rowCount es 0, significa que el usuario no tenía ninguna membresía con estado 'activa'
    if (res.rowCount === 0) {
      throw new PlanNotFound("");
    }

    return true;
  }
}

export const planRepository = new PlanRepository();
