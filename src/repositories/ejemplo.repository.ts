// import type { Usuario, UsuarioPost } from "../schemas/usuario.schema.ts";
// import { myPool } from "../plugins/db.ts";
// import { UserNotFoundError } from "../errors/usuariosErrors.ts";

// export class UsuarioRepository {
//   baseQuery = `SELECT id_usuario, nombre, fecha_nacimiento, is_admin FROM public.usuarios`;
//   deleteQuery = `DELETE FROM public.usuarios WHERE id_usuario = $1`;

//   //Este es el metodo que utilizamos para loguearnos, recibe una contraseña que la recibimos en la ruta auth en el body
//   async auth(nombre: string, password: string): Promise<Usuario> {
//     const consulta = `${this.baseQuery} WHERE nombre = $1 AND password_hash = crypt($2, password_hash);`;

//     const res = await myPool.query(consulta, [nombre, password]);

//     if (res.rowCount === 0) {
//       //Si no hay coincidencias del password_hash de la contraseña que se ingresó en el body con algún password_hash de la base de datos
//       // entonces no está autorizado.
//       throw new Error("No autorizado"); //TO DO: Corregir los errores con nuestros propios tipos, esto devuelve error 500 en vez de 401
//     }

//     //Devuelve la fila del usuario con sus datos, o sea {usuario: Renzo, contraseña: MelnikSoyTuFan123...}
//     return res.rows[0];

//     //La idea es que esto en auth se usa para generar el token, la diferencia es que ahora en vez de generarlo en el momento checkeamos que
//     //el usuario exista en la base de datos y el hash de la contraseña coincida.
//   }

//   async getAll(): Promise<Usuario[]> {
//     const consulta = `SELECT * FROM usuarios U`;

//     const res = await myPool.query(consulta);
//     return res.rows;
//   }

//   async getById(id: number): Promise<Usuario> {
//     const consulta = `${this.baseQuery} WHERE id_usuario = $1`;

//     const res = await myPool.query(consulta, [id]);

//     if (res.rowCount === 0) {
//       throw new UserNotFoundError();
//     }

//     return res.rows[0];
//   }

//   async getOneBy(data: Partial<Usuario>): Promise<Usuario> {
//     throw new Error("Not implemented");
//   }

//   async findAll(data: Partial<Usuario>): Promise<Usuario[]> {
//     throw new Error("Not implemented");
//   }

//   async create(data: UsuarioPost): Promise<Usuario> {
//     // crypt($4, gen_salt('bf')) es para encriptar la contraseña que se recibe en el body y guardarla en la base de datos
//     const consulta = `
//     INSERT INTO public.usuarios
//       (nombre, fecha_nacimiento, is_admin, password_hash)
//     VALUES
//       ($1, $2, $3, crypt($4, gen_salt('bf')))
//     RETURNING
//       id_usuario,
//       nombre,
//       fecha_nacimiento,
//       is_admin;
//   `;

//     const res = await myPool.query(consulta, [
//       data.nombre,
//       data.fecha_nacimiento,
//       data.is_admin,
//       data.password,
//     ]);

//     return res.rows[0];
//   }

//   async update(id: number, data: Partial<Usuario>): Promise<Usuario> {
//   const consulta = `
//     UPDATE public.usuarios
//     SET
//       nombre = $1,
//       fecha_nacimiento = $2,
//       is_admin = $3
//     WHERE id_usuario = $4
//     RETURNING id_usuario, nombre, fecha_nacimiento, is_admin;
//   `;

//   const res = await myPool.query(consulta, [
//     data.nombre,
//     data.fecha_nacimiento,
//     data.is_admin,
//     id,
//   ]);

//   if (res.rowCount === 0) {
//     throw new UserNotFoundError();
//   }

//   return res.rows[0];
// }

//   async erase(id: number): Promise<Boolean> {
//     const consulta = this.deleteQuery;

//     const res = await myPool.query(consulta, [id]);

//     if ((res.rowCount ?? 0) > 0) {
//       return true;
//     } else {
//       throw new UserNotFoundError();
//     }
//   }
// }

// export const usuarioRepository = new UsuarioRepository();
