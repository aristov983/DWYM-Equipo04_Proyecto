import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../environments/environment';
import { Metrica, MetricaCreate } from '../models/metrica';

@Service()
export class MetricaService {
  readonly #httpClient = inject(HttpClient);
  readonly #baseUrl = environment.apiUrl + '/metricas';

  public async getMisMetricas(limite?: number) {
    return firstValueFrom(
      this.#httpClient.get<Metrica[]>(`${this.#baseUrl}/mis-metricas`, {
        params: limite ? { limite } : {},
      }),
    );
  }

  public async registrarMia(metrica: MetricaCreate) {
    return firstValueFrom(
      this.#httpClient.post<Metrica>(`${this.#baseUrl}/mis-metricas`, metrica),
    );
  }

  public async getMetricasDeSocio(idSocio: number, limite?: number) {
    return firstValueFrom(
      this.#httpClient.get<Metrica[]>(`${this.#baseUrl}/socio/${idSocio}`, {
        params: limite ? { limite } : {},
      }),
    );
  }

  public async registrarDeSocio(idSocio: number, metrica: MetricaCreate) {
    return firstValueFrom(
      this.#httpClient.post<Metrica>(`${this.#baseUrl}/socio/${idSocio}`, metrica),
    );
  }
}