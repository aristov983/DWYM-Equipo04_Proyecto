import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { environment } from '../../environments/environment';
import { firstValueFrom } from 'rxjs';
import {
  Ejercicio,
  EjercicioDelDia,
  RutinaCreate,
  RutinaResumen,
  RutinaDetalle,
} from '../models/rutina';

@Service()
export class RutinaService {
  readonly #httpClient = inject(HttpClient);

  readonly #rutinaUrl = environment.apiUrl + '/rutinas';
  readonly #ejerciciosUrl = environment.apiUrl + '/ejercicios';

  //rutinas
  public async crearRutina(rutina: RutinaCreate) {
    return firstValueFrom(this.#httpClient.post(this.#rutinaUrl, rutina));
  }
  public async actualizarRutina(idRutina: number, rutina: RutinaCreate) {
    return firstValueFrom(this.#httpClient.put(`${this.#rutinaUrl}/${idRutina}`, rutina));
  }
  public async getMisRutinasdia(diaSemana?: number) {
    return firstValueFrom(
      this.#httpClient.get<EjercicioDelDia[]>(`${this.#rutinaUrl}/mis-rutinas`, {
        params: diaSemana ? { dia_semana: diaSemana } : {},
      }),
    );
  }

  //plantillas
  public async getMisPlantillas() {
    return firstValueFrom(this.#httpClient.get<RutinaResumen[]>(this.#rutinaUrl));
  }

  public async getPlantillaPorId(id: number) {
    return firstValueFrom(this.#httpClient.get<RutinaDetalle>(`${this.#rutinaUrl}/${id}`));
  }

  //en base a EjercicioQuerySchema para buscar ejercicios con filtros
  public async buscarEjercicios(filtros?: {
    q?: string;
    parte_cuerpo?: string;
    equipamiento?: string;
    limit?: number;
    offset?: number;
  }) {
    const params = new URLSearchParams();
    for (const [clave, valor] of Object.entries(filtros ?? {})) {
      if (valor !== undefined) params.set(clave, String(valor));
    }
    const query = params.toString();
    return firstValueFrom(
      this.#httpClient.get<Ejercicio[]>(
        query ? `${this.#ejerciciosUrl}?${query}` : this.#ejerciciosUrl,
      ),
    );
  }

  public async asignarRutina(idRutina: number, idSocio: number, fechaFin?: string) {
    return firstValueFrom(
      this.#httpClient.post(`${this.#rutinaUrl}/${idRutina}/asignar`, {
        id_socio: idSocio,
        ...(fechaFin ? { fecha_fin: fechaFin } : {}),
      }),
    );
  }

  public async desvincularRutina(idAsignacion: number) {
    return firstValueFrom(
      this.#httpClient.delete(`${this.#rutinaUrl}/asignaciones/${idAsignacion}`),
    );
  }

  public async eliminarRutina(idRutina: number) {
    return firstValueFrom(this.#httpClient.delete(`${this.#rutinaUrl}/${idRutina}`));
  }
}
