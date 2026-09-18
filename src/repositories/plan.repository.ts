import { myPool } from "../plugins/db.ts";
import type { Plan, PlanCreateBody } from "../schemas/plan-schemas.ts";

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
}

export const planRepository = new PlanRepository();
