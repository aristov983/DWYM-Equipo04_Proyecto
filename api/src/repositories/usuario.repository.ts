import { BadCredentials, WrongCurrentPassword } from "../errors/authErrors.ts";
import {
  NotFound,
  UltimoAdmin,
  TokenInvalido,
} from "../errors/usuariosErrors.ts";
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
  UsuarioListado,
  UsuarioQuery,
  MisDatos,
  EntrenadorPatchBody,
  SocioDelEntrenador,
} from "../schemas/usuario-schemas.ts";
import crypto from "node:crypto";

// Columnas permitidas para ORDER BY. Los identificadores no se pueden mandar como
// parámetro ($1), así que lo que llega por la URL se usa SOLO como clave de este mapa:
// al SQL llega siempre una de estas cadenas fijas, nunca el texto del usuario.
const COLUMNAS_ORDEN: Record<UsuarioQuery["ordenar_por"], string> = {
  id_usuario: "id_usuario",
  nombre: "nombre",
  apellido: "apellido",
  email: "email",
  rol: "rol",
  estado: "estado",
  fecha_nacimiento: "fecha_nacimiento",
  fecha_alta: "fecha_alta",
};

// Escapa los comodines de LIKE/ILIKE (\, % y _) para que el texto buscado se tome literal.
// Sin esto, buscar "%" o "_" devolvería todos los usuarios.
function escaparLike(texto: string): string {
  return texto.replace(/[\\%_]/g, "\\$&");
}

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

  async getAll(filtros: UsuarioQuery): Promise<UsuarioListado> {
    const { page, limit, orden } = filtros;

    const condiciones: string[] = [];
    const valores: unknown[] = [];

    // Guarda el valor y devuelve su placeholder ($1, $2...). Los valores del usuario
    // SIEMPRE viajan como parámetros: nunca se concatenan dentro del SQL.
    const param = (valor: unknown): string => {
      valores.push(valor);
      return `$${valores.length}`;
    };

    if (filtros.nombre) {
      condiciones.push(
        `nombre ILIKE ${param(`%${escaparLike(filtros.nombre)}%`)} ESCAPE '\\'`,
      );
    }
    if (filtros.apellido) {
      condiciones.push(
        `apellido ILIKE ${param(`%${escaparLike(filtros.apellido)}%`)} ESCAPE '\\'`,
      );
    }
    if (filtros.rol) {
      condiciones.push(`rol = ${param(filtros.rol)}`);
    }
    if (filtros.estado) {
      condiciones.push(`estado = ${param(filtros.estado)}`);
    }
    if (filtros.fecha_nacimiento_desde) {
      condiciones.push(
        `fecha_nacimiento >= ${param(filtros.fecha_nacimiento_desde)}::date`,
      );
    }
    if (filtros.fecha_nacimiento_hasta) {
      condiciones.push(
        `fecha_nacimiento <= ${param(filtros.fecha_nacimiento_hasta)}::date`,
      );
    }
    if (filtros.fecha_alta_desde) {
      condiciones.push(
        `fecha_alta::date >= ${param(filtros.fecha_alta_desde)}::date`,
      );
    }
    if (filtros.fecha_alta_hasta) {
      condiciones.push(
        `fecha_alta::date <= ${param(filtros.fecha_alta_hasta)}::date`,
      );
    }

    const where = condiciones.length
      ? `WHERE ${condiciones.join(" AND ")}`
      : "";

    // Columna y sentido salen de valores fijos (lista blanca), no del texto del usuario.
    const columna =
      COLUMNAS_ORDEN[filtros.ordenar_por] ?? COLUMNAS_ORDEN.apellido;
    const sentido = orden === "desc" ? "DESC" : "ASC";

    // El conteo usa solo los parámetros de los filtros (antes de agregar limit/offset).
    const valoresConteo = [...valores];
    const limitSql = param(limit);
    const offsetSql = param((page - 1) * limit);

    const consultaConteo = `SELECT COUNT(*)::int AS total FROM public.usuarios ${where}`;

    const consultaPagina = [
      "SELECT id_usuario, email, telefono, nombre, apellido, rol, estado,",
      "TO_CHAR(fecha_nacimiento, 'YYYY-MM-DD') AS fecha_nacimiento,",
      "TO_CHAR(fecha_alta, 'YYYY-MM-DD') AS fecha_alta,",
      "altura_cm::float AS altura_cm,",
      "objetivo,",
      "foto_url",
      "FROM public.usuarios",
      where,
      // Desempates fijos: sin ellos, la paginación puede repetir o saltear filas.
      `ORDER BY ${columna} ${sentido}, apellido ASC, nombre ASC, id_usuario ASC`,
      `LIMIT ${limitSql} OFFSET ${offsetSql}`,
    ].join(" ");

    const [conteo, pagina] = await Promise.all([
      myPool.query(consultaConteo, valoresConteo),
      myPool.query(consultaPagina, valores),
    ]);

    const total: number = conteo.rows[0].total;

    return {
      total,
      page,
      limit,
      last_page: Math.max(1, Math.ceil(total / limit)),
      usuarios: pagina.rows,
    };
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
        TO_CHAR(fecha_alta, 'YYYY-MM-DD') AS fecha_alta,
        TO_CHAR(fecha_alta, 'YYYY-MM-DD') AS fecha_alta,
        altura_cm::float AS altura_cm,
        objetivo,
        foto_url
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
    const socioConsulta = `SELECT id_usuario, email, telefono, nombre, apellido, estado, TO_CHAR(fecha_nacimiento, 'YYYY-MM-DD') AS fecha_nacimiento, altura_cm::float AS altura_cm, objetivo, observaciones, TO_CHAR(fecha_alta, 'YYYY-MM-DD') AS fecha_alta FROM public.usuarios WHERE id_usuario = $1 AND rol='socio'`;

    const resUsuario = await myPool.query(socioConsulta, [id]);

    if (resUsuario.rowCount === 0) {
      throw new NotFound("");
    }

    return resUsuario.rows[0];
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

  async getMisDatos(id: number): Promise<MisDatos> {
    const res = await myPool.query(
      `
      SELECT
        id_usuario,
        nombre,
        apellido,
        email,
        telefono,
        TO_CHAR(fecha_nacimiento, 'YYYY-MM-DD') AS fecha_nacimiento,
        altura_cm::float AS altura_cm,
        objetivo
      FROM public.usuarios
      WHERE id_usuario = $1;
      `,
      [id],
    );

    if (res.rowCount === 0) throw new NotFound("");

    return res.rows[0];
  }

  async updateMisDatos(
    id: number,
    data: SocioDatosPatchBody,
  ): Promise<MisDatos> {
    const columnas = [
      "nombre",
      "apellido",
      "email",
      "telefono",
      "fecha_nacimiento",
      "altura_cm",
      "objetivo",
    ] as const;

    const asignaciones: string[] = [];
    const valores: unknown[] = [];

    for (const columna of columnas) {
      if (data[columna] !== undefined) {
        valores.push(data[columna]);
        asignaciones.push(`${columna} = $${valores.length}`);
      }
    }

    if (asignaciones.length === 0) {
      //si no se aactualizo nada devolvemos tal cual
      return this.getMisDatos(id);
    }

    valores.push(id);

    const consulta = `
      UPDATE public.usuarios
         SET ${asignaciones.join(", ")}
       WHERE id_usuario = $${valores.length}
      RETURNING
        id_usuario,
        nombre,
        apellido,
        email,
        telefono,
        TO_CHAR(fecha_nacimiento, 'YYYY-MM-DD') AS fecha_nacimiento,
        altura_cm::float AS altura_cm,
        objetivo;
    `;

    const res = await myPool.query(consulta, valores);

    if (res.rowCount === 0) throw new NotFound("");

    return res.rows[0];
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
        TO_CHAR(fecha_inicio, 'YYYY-MM-DD')      AS fecha_inicio,
        TO_CHAR(fecha_vencimiento, 'YYYY-MM-DD') AS fecha_vencimiento,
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
        AND EXISTS (SELECT 1 FROM usuario_actualizado)
      RETURNING id_membresia
    ),
    -- un socio dado de baja ya no tiene rutina vigente
    rutina_cerrada AS (
      UPDATE public.rutinas_asignadas
      SET activa = FALSE, fecha_fin = CURRENT_DATE
      WHERE id_socio = $1 AND activa
        AND EXISTS (SELECT 1 FROM usuario_actualizado)
      RETURNING id_asignacion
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
    // Ademas de inactivarlo, cierra las rutinas que tenia asignadas: sus socios
    // quedan sin entrenador asignado (es lo que avisa el front al confirmar).
    const consulta = `
    WITH entrenador_actualizado AS (
      UPDATE public.usuarios
      SET estado = 'inactivo'
      WHERE id_usuario = $1
        AND rol = 'entrenador'
      RETURNING id_usuario, nombre, apellido, estado
    ),
    asignaciones_cerradas AS (
      UPDATE public.rutinas_asignadas
      SET activa = FALSE, fecha_fin = CURRENT_DATE
      WHERE id_entrenador = $1 AND activa
        AND EXISTS (SELECT 1 FROM entrenador_actualizado)
      RETURNING id_asignacion
    )
    SELECT id_usuario, nombre, apellido, estado FROM entrenador_actualizado;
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

      // Si es socio, se cancela su membresía activa y se cierra su rutina vigente
      if (rol === "socio") {
        await client.query(
          `UPDATE public.membresias SET estado = 'cancelada'
					WHERE id_socio = $1 AND estado = 'activa'`,
          [id],
        );
        await client.query(
          `UPDATE public.rutinas_asignadas SET activa = FALSE, fecha_fin = CURRENT_DATE
					WHERE id_socio = $1 AND activa`,
          [id],
        );
      }

      // Si es entrenador, se cierran las rutinas que tenia asignadas
      if (rol === "entrenador") {
        await client.query(
          `UPDATE public.rutinas_asignadas SET activa = FALSE, fecha_fin = CURRENT_DATE
					WHERE id_entrenador = $1 AND activa`,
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

  // RESET PASSWORD

  // 1.Crea un token de recuperacion y devuelve el token EN CLARO, que es lo unico que viaja al mail. En la base queda solo su hash. Null si no existe o el usuario esta inactivo
  async crearTokenReset(
    email: string,
  ): Promise<{ token: string; id_usuario: number; nombre: string } | null> {
    const usuario = await myPool.query(
      `SELECT id_usuario, nombre FROM public.usuarios
     WHERE email = $1 AND estado = 'activo'`,
      [email],
    );

    if (usuario.rowCount === 0) {
      return null;
    }

    const { id_usuario, nombre } = usuario.rows[0];

    // 32 bytes aleatorios en hex: imposible de adivinar por fuerza bruta.
    const token = crypto.randomBytes(32).toString("hex");
    const tokenHash = crypto.createHash("sha256").update(token).digest("hex");

    // Invalidamos los pedidos anteriores que siguieran abiertos.
    await myPool.query(
      `UPDATE public.password_resets
     SET usado = now()
     WHERE id_usuario = $1 AND usado IS NULL`,
      [id_usuario],
    );

    await myPool.query(
      `INSERT INTO public.password_resets (id_usuario, token_hash, expira)
     VALUES ($1, $2, now() + interval '30 minutes')`,
      [id_usuario, tokenHash],
    );

    return { token, id_usuario, nombre };
  }

  // 2.Canjea el token por una contrasena nueva, sino no hace nada.
  async restablecerPassword(
    token: string,
    passwordNueva: string,
  ): Promise<void> {
    const tokenHash = crypto.createHash("sha256").update(token).digest("hex");
    const client = await myPool.connect();

    try {
      await client.query("BEGIN");

      const reset = await client.query(
        `SELECT id_usuario FROM public.password_resets
       WHERE token_hash = $1
         AND usado IS NULL
         AND expira > now()
       FOR UPDATE`,
        [tokenHash],
      );

      if (reset.rowCount === 0) {
        throw new TokenInvalido();
      }

      const { id_usuario } = reset.rows[0];

      await client.query(
        `UPDATE public.usuarios_credenciales
       SET password_hash = crypt($1, gen_salt('bf'))
       WHERE id_usuario = $2`,
        [passwordNueva, id_usuario],
      );

      await client.query(
        `UPDATE public.password_resets SET usado = now() WHERE token_hash = $1`,
        [tokenHash],
      );

      await client.query("COMMIT");
    } catch (e) {
      await client.query("ROLLBACK");
      throw e;
    } finally {
      client.release();
    }
  }

  //socios con una rutina de un entrenador
  async getSociosParaEntrenador(
    idEntrenador: number,
    soloMios: boolean,
  ): Promise<SocioDelEntrenador[]> {
    const consulta = `
      SELECT
        u.id_usuario,
        u.nombre,
        u.apellido,
        u.email,
        ra.id_asignacion,
        r.id_rutina,
        r.nombre                              AS rutina,
        TO_CHAR(ra.fecha_asignacion, 'YYYY-MM-DD') AS fecha_asignacion
      FROM public.usuarios u
      LEFT JOIN public.rutinas_asignadas ra
        ON  ra.id_socio      = u.id_usuario
        AND ra.id_entrenador = $1
        AND ra.activa
      LEFT JOIN public.rutinas r
        ON r.id_rutina = ra.id_rutina
      WHERE u.rol = 'socio'
        AND u.estado = 'activo'
        AND ($2 = FALSE OR ra.id_asignacion IS NOT NULL)
      ORDER BY lower(u.apellido), lower(u.nombre);
    `;

    const res = await myPool.query(consulta, [idEntrenador, soloMios]);

    return res.rows;
  }

  async actualizarFoto(id: number, fotoUrl: string): Promise<string> {
    const res = await myPool.query(
      `UPDATE public.usuarios
          SET foto_url = $1
        WHERE id_usuario = $2
       RETURNING foto_url;`,
      [fotoUrl, id],
    );

    if (res.rowCount === 0) throw new NotFound("");

    return res.rows[0].foto_url;
  }
}

export const usuarioRepository = new UsuarioRepository();
