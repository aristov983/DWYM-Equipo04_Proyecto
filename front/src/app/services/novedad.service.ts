import { inject, Service } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../environments/environment';
import { Novedad, NovedadPublica, NovedadCreate, NovedadPatch } from '../models/novedad';

@Service()
export class NovedadService {
  readonly #baseUrl = environment.apiUrl + '/novedades';
  readonly #httpClient = inject(HttpClient);

  //publicadas en home sin logueado
  public async getPublicadas() {
    return firstValueFrom(this.#httpClient.get<NovedadPublica[]>(this.#baseUrl));
  }

  //publicadas o no, solo para admin
  public async getTodas() {
    return firstValueFrom(this.#httpClient.get<Novedad[]>(`${this.#baseUrl}/todas`));
  }

  public async crear(novedad: NovedadCreate) {
    return firstValueFrom(this.#httpClient.post<Novedad>(this.#baseUrl, novedad));
  }

  public async actualizar(id: number, cambios: NovedadPatch) {
    return firstValueFrom(this.#httpClient.patch<Novedad>(`${this.#baseUrl}/${id}`, cambios));
  }

  public async eliminar(id: number) {
    return firstValueFrom(this.#httpClient.delete(`${this.#baseUrl}/${id}`));
  }

  public async getPublicadaPorId(id: number) {
    return firstValueFrom(this.#httpClient.get<NovedadPublica>(`${this.#baseUrl}/${id}`));
  }

  public async subirImagen(archivo: File) {
    const formData = new FormData();
    formData.append('file', archivo, archivo.name);

    return firstValueFrom(
      this.#httpClient.post<{ imagen_url: string }>(`${this.#baseUrl}/imagen`, formData),
    );
  }
}
