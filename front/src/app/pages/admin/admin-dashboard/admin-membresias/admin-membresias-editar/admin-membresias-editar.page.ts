import { Component, computed, inject, input, resource, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { IonButton, IonContent, IonIcon } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { chevronBack } from 'ionicons/icons';
import { MembresiaFormComponent } from '../../../../../components/membresia-form/membresia-form.component';
import { FinanzaService } from '../../../../../services/finanza.service';
import { PlanCreate } from '../../../../../models/plan';

@Component({
  imports: [IonContent, IonButton, IonIcon, MembresiaFormComponent, RouterLink],
  selector: 'app-admin-membresias-editar',
  styleUrl: './admin-membresias-editar.page.css',
  templateUrl: './admin-membresias-editar.page.html',
})
export class AdminMembresiasEditarPage {
  public readonly id = input.required<number, string>({
    transform: (valor) => Number(valor),
  });

  readonly #router = inject(Router);
  readonly #finanzasService = inject(FinanzaService);

  protected readonly error = signal<string | null>(null);

  protected readonly membresiaResource = resource({
    params: () => ({ id: this.id() }),
    loader: async ({ params }) => this.#finanzasService.getPlanById(params.id),
  });

  // Solo los campos del form (sin id ni otros campos de la API).
  protected readonly membresia = computed<PlanCreate | null>(() => {
    const plan = this.membresiaResource.value();
    if (!plan) return null;

    return {
      nombre: plan.nombre,
      descripcion: plan.descripcion ?? '',
      precio: plan.precio,
      dias_duracion: plan.dias_duracion,
      activo: plan.activo,
    };
  });

  protected async onGuardarMembresia(plan: PlanCreate) {
    this.error.set(null);

    try {
      await this.#finanzasService.actualizarPlan(plan, this.id());
      await this.#router.navigate(['/admin/membresias']);
    } catch (e) {
      this.error.set(this.#mensajeDeError(e));
    }
  }

  #mensajeDeError(e: unknown): string {
    if (e instanceof HttpErrorResponse) {
      if (e.status === 0) return 'No se pudo conectar con el servidor.';
      if (e.status === 409) return 'Ya existe una membresía con ese nombre.';
      return e.error?.message ?? 'Ocurrió un error inesperado.';
    }
    return 'Ocurrió un error inesperado.';
  }

  public ionViewWillEnter(): void {
    this.membresiaResource.reload();
  }

  constructor() {
    addIcons({ chevronBack });
  }
}
