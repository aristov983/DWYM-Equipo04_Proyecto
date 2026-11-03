import { inject, Service } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../environments/environment';
import { Plan, PlanCreate } from '../models/plan';
import { Pago, PagoCreate, MiEstadoCuenta } from '../models/pago';

@Service()
export class FinanzaService {
  readonly #baseUrl = environment.apiUrl + '/finanzas';
  readonly #httpClient = inject(HttpClient);

  public async crearPlan(plan: PlanCreate) {
    return firstValueFrom(this.#httpClient.post<Plan>(`${this.#baseUrl}/planes`, plan));
  }

  public async asignarPlan(idSocio: number, idPlan: number) {
    return firstValueFrom(
      this.#httpClient.post<{ message: string }>(`${this.#baseUrl}/planes/${idSocio}`, {
        id_plan: idPlan,
      }),
    );
  }

  public async cancelarMembresia(idSocio: number) {
    return firstValueFrom(
      this.#httpClient.patch<{ message: string }>(
        `${this.#baseUrl}/planes/${idSocio}/cancelar`,
        {},
      ),
    );
  }

  public async registrarPago(pago: PagoCreate) {
    return firstValueFrom(this.#httpClient.post<Pago>(`${this.#baseUrl}/pagos`, pago));
  }

  public async getMiEstadoDeCuenta() {
    return firstValueFrom(this.#httpClient.get<MiEstadoCuenta>(`${this.#baseUrl}/mis-pagos`));
  }

  public async getPlanes(soloActivos?: boolean) {
    return firstValueFrom(
      this.#httpClient.get<Plan[]>(`${this.#baseUrl}/planes`, {
        params: soloActivos === undefined ? {} : { activo: soloActivos },
      }),
    );
  }
}
