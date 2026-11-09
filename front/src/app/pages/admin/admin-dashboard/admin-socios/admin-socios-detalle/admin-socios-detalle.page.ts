import { Component, inject, input, resource, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { SociosForm } from '../../../../../components/socios/socios.form';
import { UsuarioService } from '../../../../../services/usuario.service';
import { SocioFormValue } from '../../../../../models/socio';
import { IonButton, IonContent, IonIcon } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { chevronBack } from 'ionicons/icons';

@Component({
  imports: [SociosForm, RouterLink, IonContent, IonButton, IonIcon],
  selector: 'app-admin-socios-detalle',
  styleUrl: './admin-socios-detalle.page.css',
  templateUrl: './admin-socios-detalle.page.html',
})
export class AdminSociosDetallePage {
  public readonly id = input.required<number, string>({
    transform: (valor) => Number(valor),
  });

  readonly #router = inject(Router);
  readonly #usuarioService = inject(UsuarioService);

  protected readonly error = signal<string | null>(null);

  protected readonly socioResource = resource({
    params: () => ({ id: this.id() }),
    loader: async ({ params }) => this.#usuarioService.getSocio(params.id),
  });

  protected async onGuardarSocio(v: SocioFormValue) {
    this.error.set(null);

    try {
      //SocioPatchSchema solo acepta estos
      await this.#usuarioService.actualizarSocio(this.id(), {
        nombre: v.nombre,
        apellido: v.apellido,
        email: v.email,
        // Vacio va como undefined: '' chocaria con el UNIQUE de telefono.
        telefono: v.telefono || undefined,
        estado: v.estado,
      });

      await this.#router.navigate(['/admin/socios']);
    } catch (e) {
      this.error.set(this.#mensajeDeError(e));
    }
  }

  #mensajeDeError(e: unknown): string {
    if (e instanceof HttpErrorResponse) {
      if (e.status === 0) return 'No se pudo conectar con el servidor.';
      if (e.status === 409) return 'Ya existe un usuario con ese email.';
      return e.error?.message ?? 'Ocurrió un error inesperado.';
    }
    return 'Ocurrió un error inesperado.';
  }

  public ionViewWillEnter(): void {
    this.socioResource.reload();
  }

  constructor() {
    addIcons({ chevronBack });
  }
}
