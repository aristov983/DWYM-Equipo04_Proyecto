import { BadCredentials } from "../errors/authErrors.ts";
import { myPool } from "../plugins/db.ts";
import type { Usuario } from "../schemas/usuario-schemas.ts";

export class UsuarioRepository {
  async auth(email: string, password: string): Promise<Usuario> {
    const consulta = `SELECT id_usuario, nombre, apellido, email, rol, estado FROM public.usuarios WHERE email = $1 AND password_hash = crypt($2, password_hash) AND estado=$3`;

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

  async getById(id: number): Promise<Usuario> {
    throw new Error("Not implemented");
  }

  async getOneBy(data: Partial<Usuario>): Promise<Usuario> {
    throw new Error("Not implemented");
  }

  async findAll(data: Partial<Usuario>): Promise<Usuario[]> {
    throw new Error("Not implemented");
  }

  async create(data: Usuario): Promise<Usuario> {
    throw new Error("Not implemented");
  }

  async update(id: string, data: Partial<Usuario>): Promise<Usuario> {
    throw new Error("Not implemented");
  }

  async erase(id: number): Promise<void> {
    throw new Error("Not implemented");
  }
}

export const usuarioRepository = new UsuarioRepository();
