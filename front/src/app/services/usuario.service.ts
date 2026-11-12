import { inject, Service } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../environments/environment';
import { UsuarioListado, UsuarioFiltros, RolUsuario, SocioDelEntrenador } from '../models/usuario';
import { Socio, SocioCreate, SocioPatch, SocioEstado, SocioBaja } from '../models/socio';
import { Entrenador, EntrenadorCreate } from '../models/entrenador';
import { MisDatos } from '../models/usuario';

@Service()
export class UsuarioService {
  readonly #baseUrl = environment.apiUrl + '/usuarios';
  readonly #httpClient = inject(HttpClient);

  //total usuarios
  public async getUsuarios(rol?: RolUsuario) {
    const url = rol ? `${this.#baseUrl}?rol=${rol}` : this.#baseUrl;
    return firstValueFrom(this.#httpClient.get<UsuarioListado>(url));
  }

  //usuarios paginados y filtrados (GET /usuarios?page=1&limit=10&nombre=ana&rol=socio...)
  public async getUsuariosPaginados(filtros: UsuarioFiltros = {}) {
    // HttpParams codifica los valores (espacios, &, #, tildes...) y evita armar la URL a mano.
    let params = new HttpParams();
    for (const [clave, valor] of Object.entries(filtros)) {
      if (valor !== undefined && valor !== null && valor !== '') {
        params = params.set(clave, String(valor));
      }
    }
    return firstValueFrom(this.#httpClient.get<UsuarioListado>(this.#baseUrl, { params }));
  }

  //socios

  public async getSociosPorEstado(estado: 'al_dia' | 'moroso') {
    return firstValueFrom(
      this.#httpClient.get<SocioEstado[]>(`${this.#baseUrl}/socios?estado=${estado}`),
    );
  }

  public async getSocio(id: number) {
    return firstValueFrom(this.#httpClient.get<Socio>(`${this.#baseUrl}/socios/${id}`));
  }

  public async crearSocio(socio: SocioCreate) {
    return firstValueFrom(this.#httpClient.post<Socio>(`${this.#baseUrl}/socios`, socio));
  }

  public async actualizarSocio(id: number, cambios: SocioPatch) {
    return firstValueFrom(
      this.#httpClient.patch<SocioPatch>(`${this.#baseUrl}/socios/${id}`, cambios),
    );
  }

  public async darDeBajaSocio(id: number) {
    return firstValueFrom(this.#httpClient.delete<SocioBaja>(`${this.#baseUrl}/socios/${id}`));
  }

  //entrenadores
  public async getEntrenador(id: number) {
    return firstValueFrom(this.#httpClient.get<Entrenador>(`${this.#baseUrl}/entrenadores/${id}`));
  }

  public async crearEntrenador(entrenador: EntrenadorCreate) {
    return firstValueFrom(
      this.#httpClient.post<Entrenador>(`${this.#baseUrl}/entrenadores`, entrenador),
    );
  }

  public async actualizarEntrenador(id: number, cambios: Partial<EntrenadorCreate>) {
    return firstValueFrom(
      this.#httpClient.patch<MisDatos>(`${this.#baseUrl}/entrenadores/${id}`, cambios),
    );
  }

  public async darDeBajaEntrenador(id: number) {
    return firstValueFrom(this.#httpClient.delete(`${this.#baseUrl}/entrenadores/${id}`));
  }

  //mis datos para cualquier usuario logueado

  public async actualizarMisDatos(cambios: Partial<MisDatos>) {
    return firstValueFrom(this.#httpClient.patch<MisDatos>(`${this.#baseUrl}/mis-datos`, cambios));
  }

  public async borrarMiCuenta() {
    return firstValueFrom(this.#httpClient.delete(`${this.#baseUrl}/mis-datos`));
  }

  public async getSociosDelEntrenador(soloMios = false) {
    return firstValueFrom(
      this.#httpClient.get<SocioDelEntrenador[]>(`${this.#baseUrl}/entrenador/socios`, {
        params: { solo_mios: soloMios },
      }),
    );
  }

  public async subirMiFoto(archivo: Blob, nombre = 'foto.webp') {
    const formData = new FormData();
    formData.append('file', archivo, nombre);

    return firstValueFrom(
      this.#httpClient.post<{ foto_url: string }>(`${this.#baseUrl}/mi-foto`, formData),
    );
  }
}
