import { BadCredentials, WrongCurrentPassword } from "../errors/authErrors.ts";
import { NotFound, UltimoAdmin } from "../errors/usuariosErrors.ts";
import { myPool } from "../plugins/db.ts";
import type {
	PatchSocioBody,
	Socio,
	SocioBaja,
	Usuario,
	UsuarioPayload,
	SocioCreateBody,
	EntrenadorCreateBody,
	Entrenador,
	EntrenadorBaja,
	SocioEstado,
	SocioDatosPatchBody,
	SocioDatos,
	UsuarioListado,
	MisDatos,
	EntrenadorPatchBody,
} from "../schemas/usuario-schemas.ts";

export class UsuarioRepository {
	async auth(email: string, password: string): Promise<UsuarioPayload> {
		const consulta = `SELECT u.id_usuario, u.nombre, u.apellido, u.email, u.rol, u.estado FROM public.usuarios u 
	JOIN public.usuarios_credenciales p ON u.id_usuario = p.id_usuario 
	WHERE u.email = $1 AND p.password_hash = crypt($2, p.password_hash) AND u.estado = $3`;

		const res = await myPool.query(consulta, [email, password, "activo"]);

		if (res.rowCount === 0) {
			//Si no hay coincidencias del password_hash de la contraseña que se ingresó en el body con algún password_hash de la base de datos
			// entonces no está autorizado.
			throw new BadCredentials("");
		}

		//Devuelve la fila del usuario con sus datos, o sea {usuario: Renzo, contraseña: MelnikSoyTuFan123...}
		return res.rows[0];
	}

	async getAll(rol?: string): Promise<UsuarioListado> {
		const consulta = `
      SELECT
        id_usuario, email, telefono, nombre, apellido, rol, estado,
        TO_CHAR(fecha_nacimiento, 'YYYY-MM-DD') AS fecha_nacimiento,
        TO_CHAR(fecha_alta, 'YYYY-MM-DD') AS fecha_alta
      FROM public.usuarios
      WHERE ($1::rol_usuario IS NULL OR rol = $1::rol_usuario)
      ORDER BY apellido, nombre;
  `;

		const res = await myPool.query(consulta, [rol ?? null]);

		return { total: res.rows.length, usuarios: res.rows };
	}

	async getUsuarioById(id: number): Promise<Usuario> {
		const consulta = `
      SELECT
        id_usuario,
        email,
        telefono,
        nombre,
        apellido,
        rol,
        estado,
        TO_CHAR(fecha_nacimiento, 'YYYY-MM-DD') AS fecha_nacimiento,
        TO_CHAR(fecha_alta, 'YYYY-MM-DD') AS fecha_alta
      FROM public.usuarios
      WHERE id_usuario = $1
    `;

		const res = await myPool.query(consulta, [id]);

		if (res.rowCount === 0) {
			throw new NotFound("");
		}

		return res.rows[0];
	}

	async getById(id: string): Promise<Socio> {
		const socioConsulta = `SELECT id_usuario, email, telefono, nombre, apellido, estado, fecha_nacimiento, altura_cm, objetivo, observaciones, fecha_alta FROM public.usuarios WHERE id_usuario = $1 AND rol='socio'`;

		const resUsuario = await myPool.query(socioConsulta, [id]);

		if (resUsuario.rowCount === 0) {
			throw new NotFound("");
		}

		return resUsuario.rows[0];
	}

	async getOneBy(data: Partial<Usuario>): Promise<Usuario> {
		throw new Error("Not implemented");
	}

	async findAll(data: Partial<Usuario>): Promise<Usuario[]> {
		throw new Error("Not implemented");
	}

	async createSocio(data: SocioCreateBody): Promise<Socio> {
		const client = await myPool.connect();

		try {
			await client.query("BEGIN");

			const res = await client.query(
				`
          INSERT INTO public.usuarios (
            email,
            telefono,
            nombre,
            apellido,
            rol,
            estado,
            fecha_nacimiento,
            altura_cm,
            objetivo,
            observaciones
          )
          VALUES ($1, $2, $3, $4, 'socio', 'activo', $5, $6, $7, $8)
          RETURNING
            id_usuario,
            nombre,
            apellido,
            email,
            telefono,
            estado,
            fecha_alta,
            fecha_nacimiento,
            altura_cm,
            objetivo,
            observaciones;
        `,
				[
					data.email,
					data.telefono ?? null,
					data.nombre,
					data.apellido,
					data.info_deportiva?.fecha_nacimiento ?? null,
					data.info_deportiva?.altura_cm ?? null,
					data.info_deportiva?.objetivo ?? null,
					data.info_deportiva?.observaciones ?? null,
				],
			);

			await client.query(
				`
          INSERT INTO public.usuarios_credenciales (id_usuario, password_hash)
          VALUES ($1, crypt($2, gen_salt('bf')));
        `,
				[res.rows[0].id_usuario, data.password],
			);

			await client.query("COMMIT");

			return res.rows[0];
		} catch (error) {
			await client.query("ROLLBACK");
			throw error;
		} finally {
			client.release();
		}
	}

	async update(
		id: string,
		data: Partial<PatchSocioBody>,
	): Promise<PatchSocioBody> {
		const userConsulta = `UPDATE public.usuarios SET 
      nombre           = COALESCE($1, nombre), 
      apellido         = COALESCE($2, apellido), 
      email            = COALESCE($3, email), 
      telefono         = COALESCE($4, telefono), 
      estado           = COALESCE($5, estado),
      fecha_nacimiento = COALESCE($6, fecha_nacimiento),
      altura_cm        = COALESCE($7, altura_cm),
      objetivo         = COALESCE($8, objetivo),
      observaciones    = COALESCE($9, observaciones)
      WHERE id_usuario = $10 AND rol = 'socio'
      RETURNING 
      nombre, 
      apellido, 
      email, 
      telefono, 
      estado,
      TO_CHAR(fecha_nacimiento, 'YYYY-MM-DD') AS fecha_nacimiento, 
      altura_cm::float AS altura_cm, 
      objetivo, 
      observaciones;`;

		const resUsuarios = await myPool.query(userConsulta, [
			data.nombre ?? null,
			data.apellido ?? null,
			data.email ?? null,
			data.telefono ?? null,
			data.estado ?? null,
			data.fecha_nacimiento ?? null,
			data.altura_cm ?? null,
			data.objetivo ?? null,
			data.observaciones ?? null,
			id,
		]);

		if (resUsuarios.rowCount === 0) {
			throw new NotFound("");
		}

		return resUsuarios.rows[0];
	}

	async updateMisDatos(id: number, data: Partial<MisDatos>): Promise<MisDatos> {
		const consulta = `
      UPDATE public.usuarios SET
        nombre   = COALESCE($1, nombre),
        apellido = COALESCE($2, apellido),
        email    = COALESCE($3, email),
        telefono = COALESCE($4, telefono)
      WHERE id_usuario = $5
      RETURNING
        id_usuario,
        nombre,
        apellido,
        email,
        telefono;
    `;

		const res = await myPool.query(consulta, [
			data.nombre ?? null,
			data.apellido ?? null,
			data.email ?? null,
			data.telefono ?? null,
			id,
		]);

		if (res.rowCount === 0) {
			throw new NotFound("");
		}

		return res.rows[0];
	}

	async erase(id: number): Promise<void> {
		throw new Error("Not implemented");
	}

	async createEntrenador(data: EntrenadorCreateBody): Promise<Entrenador> {
		const client = await myPool.connect();

		try {
			await client.query("BEGIN");

			const res = await client.query(
				`
          INSERT INTO public.usuarios (
            email,
            telefono,
            nombre,
            apellido,
            rol,
            estado
          )
          VALUES ($1, $2, $3, $4, 'entrenador', 'activo')
          RETURNING
            id_usuario,
            email,
            telefono,
            nombre,
            apellido,
            rol,
            estado,
            TO_CHAR(fecha_alta, 'YYYY-MM-DD') AS fecha_alta;
        `,
				[data.email, data.telefono ?? null, data.nombre, data.apellido],
			);

			await client.query(
				`
          INSERT INTO public.usuarios_credenciales (id_usuario, password_hash)
          VALUES ($1, crypt($2, gen_salt('bf')));
        `,
				[res.rows[0].id_usuario, data.password],
			);

			await client.query("COMMIT");

			return res.rows[0];
		} catch (error) {
			await client.query("ROLLBACK");
			throw error;
		} finally {
			client.release();
		}
	}

	async cambiarPassword(
		id: number,
		actual: string,
		nueva: string,
	): Promise<void> {
		const consulta = `
      UPDATE public.usuarios_credenciales
      SET password_hash = crypt($3, gen_salt('bf'))
      WHERE id_usuario = $1
        AND password_hash = crypt($2, password_hash);
    `;

		const res = await myPool.query(consulta, [id, actual, nueva]);

		if (res.rowCount === 0) {
			throw new WrongCurrentPassword();
		}
	}

	async getSociosBySituacion(
		situacion: "Al dia" | "Moroso",
	): Promise<SocioEstado[]> {
		const consulta = `
      SELECT
        id_socio,
        nombre,
        apellido,
        email,
        estado_usuario,
        plan,
        id_membresia,
        fecha_inicio,
        fecha_vencimiento,
        precio_acordado::float AS precio_acordado,
        total_pagado::float AS total_pagado,
        saldo_pendiente::float AS saldo_pendiente,
        situacion
      FROM public.vw_estado_socios
      WHERE situacion = $1
      ORDER BY apellido, nombre;
    `;

		const res = await myPool.query(consulta, [situacion]);

		return res.rows;
	}

	async darDeBajaSocio(id: string): Promise<SocioBaja> {
		const consulta = `
    WITH usuario_actualizado AS (
      UPDATE public.usuarios
      SET estado = 'inactivo'
      WHERE id_usuario = $1 AND rol = 'socio'
      RETURNING id_usuario, nombre, apellido, estado
    ),
    membresia_actualizada AS (
      UPDATE public.membresias
      SET estado = 'cancelada'
      WHERE id_socio = $1 AND estado = 'activa'
      RETURNING id_membresia
    )
    SELECT 
      u.id_usuario,
      u.nombre,
      u.apellido,
      u.estado,
      (EXISTS (SELECT 1 FROM membresia_actualizada)) AS membresia_cancelada
    FROM usuario_actualizado u;
  `;

		const res = await myPool.query(consulta, [id]);

		if (res.rowCount === 0) {
			throw new NotFound("");
		}

		return res.rows[0];
	}

	async updateEntrenador(
		id: string,
		data: EntrenadorPatchBody,
	): Promise<MisDatos> {
		const consulta = `
		UPDATE public.usuarios SET
		nombre   = COALESCE($1, nombre),
		apellido = COALESCE($2, apellido),
		email    = COALESCE($3, email),
		telefono = COALESCE($4, telefono)
		WHERE id_usuario = $5 AND rol = 'entrenador'
		RETURNING id_usuario, nombre, apellido, email, telefono;
	`;
		const res = await myPool.query(consulta, [
			data.nombre ?? null,
			data.apellido ?? null,
			data.email ?? null,
			data.telefono ?? null,
			id,
		]);
		if (res.rowCount === 0) throw new NotFound("");
		return res.rows[0];
	}

	async darDeBajaEntrenador(id: string): Promise<EntrenadorBaja> {
		const consulta = `
    UPDATE public.usuarios
    SET estado = 'inactivo'
    WHERE id_usuario = $1
      AND rol = 'entrenador'
    RETURNING
      id_usuario,
      nombre,
      apellido,
      estado;
  `;

		const res = await myPool.query(consulta, [id]);

		if (res.rowCount === 0) {
			throw new NotFound("");
		}

		return res.rows[0];
	}

	async anonimizarUsuario(id: number): Promise<void> {
		const client = await myPool.connect();

		try {
			await client.query("BEGIN");

			const usuario = await client.query(
				`SELECT rol FROM public.usuarios
				WHERE id_usuario = $1 AND estado = 'activo' FOR UPDATE`,
				[id],
			);
			if (usuario.rowCount === 0) {
				throw new NotFound("");
			}
			const rol = usuario.rows[0].rol;

			// No dejar el sistema sin administradores
			if (rol === "administrador") {
				const otros = await client.query(
					`SELECT 1 FROM public.usuarios
    				WHERE rol = 'administrador' AND estado = 'activo' AND id_usuario <> $1`,
					[id],
				);
				if (otros.rowCount === 0) {
					throw new UltimoAdmin();
				}
			}

			// Se pisan los datos personales; la fila queda para no romper el historial
			await client.query(
				`UPDATE public.usuarios SET
			nombre = 'Usuario',
			apellido = 'eliminado',
			email = 'eliminado-' || id_usuario || '@eliminado.invalid',
			telefono = NULL,
			fecha_nacimiento = NULL,
			altura_cm = NULL,
			objetivo = NULL,
			observaciones = NULL,
			estado = 'inactivo'
			WHERE id_usuario = $1`,
				[id],
			);

			// Sin credenciales ya no puede iniciar sesión
			await client.query(
				`DELETE FROM public.usuarios_credenciales WHERE id_usuario = $1`,
				[id],
			);

			// Si es socio, se cancela su membresía activa
			if (rol === "socio") {
				await client.query(
					`UPDATE public.membresias SET estado = 'cancelada'
					WHERE id_socio = $1 AND estado = 'activa'`,
					[id],
				);
			}

			await client.query("COMMIT");
		} catch (error) {
			await client.query("ROLLBACK");
			throw error;
		} finally {
			client.release();
		}
	}
}

export const usuarioRepository = new UsuarioRepository();
