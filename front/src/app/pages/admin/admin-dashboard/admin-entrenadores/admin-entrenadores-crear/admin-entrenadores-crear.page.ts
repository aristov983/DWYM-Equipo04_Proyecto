import { Component, inject, signal } from '@angular/core';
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
  selector: 'app-admin-entrenadores-crear',
  styleUrl: './admin-entrenadores-crear.page.css',
  templateUrl: './admin-entrenadores-crear.page.html',
})
export class AdminEntrenadoresCrearPage {
  readonly #router = inject(Router);
  readonly #usuarioService = inject(UsuarioService);

  protected readonly error = signal<string | null>(null);

  protected async onGuardarEntrenador(v: EntrenadorFormValue) {
    this.error.set(null);

    try {
      await this.#usuarioService.crearEntrenador({
        nombre: v.nombre,
        apellido: v.apellido,
        email: v.email,
        telefono: v.telefono || undefined,
        password: v.password,
      });

      await this.#router.navigate(['/admin/entrenadores']);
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

  constructor() {
    addIcons({ chevronBack });
  }
}
