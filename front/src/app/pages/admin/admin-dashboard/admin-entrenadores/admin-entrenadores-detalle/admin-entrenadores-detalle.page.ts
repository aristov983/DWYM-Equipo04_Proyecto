import { Component, inject, input, resource, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { EntrenadoresForm } from '../../../../../components/entrenadores/entrenadores.form';
import { UsuarioService } from '../../../../../services/usuario.service';
import { EntrenadorFormValue } from '../../../../../models/entrenador';
import { IonContent, IonIcon, IonButton } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { chevronBack } from 'ionicons/icons';

@Component({
  imports: [EntrenadoresForm, RouterLink, IonContent, IonButton, IonIcon],
  selector: 'app-admin-entrenadores-detalle',
  styleUrl: './admin-entrenadores-detalle.page.css',
  templateUrl: './admin-entrenadores-detalle.page.html',
})
export class AdminEntrenadoresDetallePage {
  public readonly id = input.required<number, string>({
    transform: (valor) => Number(valor),
  });

  readonly #router = inject(Router);
  readonly #usuarioService = inject(UsuarioService);

  protected readonly error = signal<string | null>(null);

  protected readonly entrenadorResource = resource({
    params: () => ({ id: this.id() }),
    loader: async ({ params }) => {
      const e = await this.#usuarioService.getEntrenador(params.id);
      return {
        nombre: e.nombre,
        apellido: e.apellido,
        email: e.email,
        telefono: e.telefono ?? '', //porq el form y la api estan distintos
      };
    },
  });

  protected async onGuardarEntrenador(v: EntrenadorFormValue) {
    this.error.set(null);

    try {
      await this.#usuarioService.actualizarEntrenador(this.id(), {
        nombre: v.nombre,
        apellido: v.apellido,
        email: v.email,
        // Vacio va como undefined: '' chocaria con el UNIQUE de telefono.
        telefono: v.telefono || undefined,
      });

      await this.#router.navigate(['/admin/entrenadores']);
    } catch (e) {
      this.error.set(this.#mensajeDeError(e));
    }
  }

  #mensajeDeError(e: unknown): string {
    if (e instanceof HttpErrorResponse) {
      if (e.status === 0) return 'No se pudo conectar con el servidor.';
      if (e.status === 404) return 'No se encontró el entrenador.';
      if (e.status === 409) return 'Ya existe un usuario con ese email.';
      return e.error?.message ?? 'Ocurrió un error inesperado.';
    }
    return 'Ocurrió un error inesperado.';
  }

  public ionViewWillEnter(): void {
    this.entrenadorResource.reload();
  }

  constructor() {
    addIcons({ chevronBack });
  }
}
