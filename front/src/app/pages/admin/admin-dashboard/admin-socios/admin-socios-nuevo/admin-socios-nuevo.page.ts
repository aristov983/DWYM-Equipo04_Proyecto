import { Component, inject, signal } from '@angular/core';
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
  selector: 'app-admin-socios-nuevo',
  styleUrl: './admin-socios-nuevo.page.css',
  templateUrl: './admin-socios-nuevo.page.html',
})
export class AdminSociosNuevoPage {
  readonly #router = inject(Router);
  readonly #usuarioService = inject(UsuarioService);

  protected readonly error = signal<string | null>(null);

  protected async onGuardarSocio(v: SocioFormValue) {
    this.error.set(null);

    try {
      //como info deportiva esta anidada les ponemos undefined si no se ponen no viajan y el schema ignora porque es opcional
      await this.#usuarioService.crearSocio({
        nombre: v.nombre,
        apellido: v.apellido,
        email: v.email,
        telefono: v.telefono || undefined,
        password: v.password,
        info_deportiva: {
          fecha_nacimiento: v.fecha_nacimiento || undefined,
          altura_cm: v.altura_cm ?? undefined, //?? por si es 0
          objetivo: v.objetivo || undefined,
          observaciones: v.observaciones || undefined,
        },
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

  constructor() {
    addIcons({ chevronBack });
  }
}
