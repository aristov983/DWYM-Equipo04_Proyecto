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

  async asociate(id_socio: number, id_plan: number): Promise<boolean> {
    const consulta = `INSERT INTO membresias (id_socio, id_plan, fecha_vencimiento, precio_acordado)
          SELECT 
            $1, 
            id_plan, 
            CURRENT_DATE + dias_duracion, 
            precio
          FROM planes
          WHERE id_plan = $2 AND activo = TRUE
          RETURNING id_membresia;
        `;

    const res = await myPool.query(consulta, [id_socio, id_plan]);

    if (res.rowCount === 0) {
      throw new PlanNotFound("");
    }

    return true;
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
