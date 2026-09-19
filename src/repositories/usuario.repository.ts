import { BadCredentials } from "../errors/authErrors.ts";
import { NotFound } from "../errors/usuariosErrors.ts";
import { myPool } from "../plugins/db.ts";
import type {
  PatchSocioBody,
  Socio,
  SocioBaja,
  Usuario,
  SocioCreateBody,
  EntrenadorCreateBody,
  Entrenador,
  EntrenadorBaja,
  SocioEstado,
} from "../schemas/usuario-schemas.ts";

export class UsuarioRepository {
  async auth(email: string, password: string): Promise<Usuario> {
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

  async getAll(): Promise<Usuario[]> {
    throw new Error("Not implemented");
  }

  async getById(id: string): Promise<Socio> {
    const socioConsulta = `SELECT id_usuario, email, telefono, nombre, apellido, estado, fecha_nacimiento, altura_cm, objetivo, observaciones, fecha_alta FROM public.usuarios WHERE id_usuario = $1 AND rol='socio'`;

    const resUsuario = await myPool.query(socioConsulta, [id]);

    if (resUsuario.rowCount === 0) {
      throw new NotFound("");
    }

    const u = resUsuario.rows[0];

    return {
      id_usuario: u.id_usuario,
      nombre: u.nombre,
      apellido: u.apellido,
      email: u.email,
      telefono: u.telefono,
      estado: u.estado,
      fecha_alta: u.fecha_alta,
      info_deportiva: {
        fecha_nacimiento: u.fecha_nacimiento,
        altura_cm: u.altura_cm,
        objetivo: u.objetivo,
        observaciones: u.observaciones,
      },
    };
  }

  async getOneBy(data: Partial<Usuario>): Promise<Usuario> {
    throw new Error("Not implemented");
  }

  async findAll(data: Partial<Usuario>): Promise<Usuario[]> {
    throw new Error("Not implemented");
  }

  async createSocio(data: SocioCreateBody): Promise<Socio> {
    const consulta = `
      INSERT INTO public.usuarios (
        email,
        telefono,
        password_hash,
        nombre,
        apellido,
        rol,
        estado,
        fecha_nacimiento,
        altura_cm,
        objetivo,
        observaciones
      )
      VALUES (
        $1,
        $2,
        crypt($3, gen_salt('bf')),
        $4,
        $5,
        'socio',
        'activo',
        $6,
        $7,
        $8,
        $9
      )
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
    `;
    const res = await myPool.query(consulta, [
      data.email,
      data.telefono ?? null,
      data.password,
      data.nombre,
      data.apellido,
      data.info_deportiva?.fecha_nacimiento ?? null,
      data.info_deportiva?.altura_cm ?? null,
      data.info_deportiva?.objetivo ?? null,
      data.info_deportiva?.observaciones ?? null,
    ]);
    const u = res.rows[0];
    return {
      id_usuario: u.id_usuario,
      nombre: u.nombre,
      apellido: u.apellido,
      email: u.email,
      telefono: u.telefono,
      estado: u.estado,
      fecha_alta: u.fecha_alta,
      info_deportiva: {
        fecha_nacimiento: u.fecha_nacimiento,
        altura_cm: u.altura_cm,
        objetivo: u.objetivo,
        observaciones: u.observaciones,
      },
    };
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
      data.info_deportiva?.fecha_nacimiento ?? null,
      data.info_deportiva?.altura_cm ?? null,
      data.info_deportiva?.objetivo ?? null,
      data.info_deportiva?.observaciones ?? null,
      id,
    ]);

    if (resUsuarios.rowCount === 0) {
      throw new NotFound("");
    }

    const u = resUsuarios.rows[0];

    return {
      nombre: u.nombre,
      apellido: u.apellido,
      email: u.email,
      telefono: u.telefono,
      estado: u.estado,
      info_deportiva: {
        fecha_nacimiento: u.fecha_nacimiento,
        altura_cm: u.altura_cm,
        objetivo: u.objetivo,
        observaciones: u.observaciones,
      },
    };
  }

  async erase(id: number): Promise<void> {
    throw new Error("Not implemented");
  }

  async createEntrenador(data: EntrenadorCreateBody): Promise<Entrenador> {
    const consulta = `
			INSERT INTO public.usuarios (
			email,
			telefono,
			password_hash,
			nombre,
			apellido,
			rol,
			estado
			)
			VALUES (
			$1,
			$2,
			crypt($3, gen_salt('bf')),
			$4,
			$5,
			'entrenador',
			'activo'
			)
			RETURNING
			id_usuario,
			email,
			telefono,
			nombre,
			apellido,
			rol,
			estado,
			TO_CHAR(fecha_alta, 'YYYY-MM-DD') AS fecha_alta;
		`;

    const res = await myPool.query(consulta, [
      data.email,
      data.telefono ?? null,
      data.password,
      data.nombre,
      data.apellido,
    ]);

    return res.rows[0];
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
    const client = await myPool.connect();

    try {
      await client.query("BEGIN");

      //Primero damos de baja al usuario
      const resUsuario = await client.query(
        `UPDATE public.usuarios
            SET estado = 'inactivo'
          WHERE id_usuario = $1 AND rol = 'socio'
          RETURNING id_usuario, nombre, apellido, estado`,
        [id],
      );

      if (resUsuario.rowCount === 0) {
        throw new NotFound("");
      }

      //Despues cancelamos la membresia activa
      const resMembresia = await client.query(
        `UPDATE public.membresias
            SET estado = 'cancelada'
          WHERE id_socio = $1 AND estado = 'activa'
          RETURNING id_membresia`,
        [id],
      );

      await client.query("COMMIT");

      const u = resUsuario.rows[0];

      return {
        id_usuario: u.id_usuario,
        nombre: u.nombre,
        apellido: u.apellido,
        estado: u.estado,
        membresia_cancelada: (resMembresia.rowCount ?? 0) > 0,
      };
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    } finally {
      client.release();
    }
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
}

export const usuarioRepository = new UsuarioRepository();
