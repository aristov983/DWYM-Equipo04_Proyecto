import { inject, Service } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../environments/environment';
import { Plan, PlanCreate, PlanEditar } from '../models/plan';
import { Pago, PagoCreate, PagoFiltros, PagoListado, MiEstadoCuenta } from '../models/pago';

@Service()
export class FinanzaService {
  readonly #baseUrl = environment.apiUrl + '/finanzas';
  readonly #httpClient = inject(HttpClient);

  public async crearPlan(plan: PlanCreate) {
    return firstValueFrom(this.#httpClient.post<Plan>(`${this.#baseUrl}/planes`, plan));
  }

  public async actualizarPlan(plan: PlanEditar, id_plan: number) {
    return firstValueFrom(this.#httpClient.patch<Plan>(`${this.#baseUrl}/planes/${id_plan}`, plan));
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

  //pagos paginados y filtrados (GET /finanzas/pagos?page=1&limit=10&id_socio=3&fecha_desde=...)
  public async getPagos(filtros: PagoFiltros = {}) {
    let params = new HttpParams();
    for (const [clave, valor] of Object.entries(filtros)) {
      if (valor !== undefined && valor !== null && valor !== '') {
        params = params.set(clave, String(valor));
      }
    }
    return firstValueFrom(this.#httpClient.get<PagoListado>(`${this.#baseUrl}/pagos`, { params }));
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

  public async getPlanById(idPlan: number) {
    return firstValueFrom(this.#httpClient.get<Plan>(`${this.#baseUrl}/planes/${idPlan}`));
  }
}
