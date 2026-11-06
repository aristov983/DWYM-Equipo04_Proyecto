import { Component, inject, signal } from '@angular/core';
import { FormField, minLength, required, form, validate, submit } from '@angular/forms/signals';
import { AuthService } from '../../../services/auth.service';
import { Router } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { IonButton, IonContent, IonIcon, IonInput, IonInputPasswordToggle, IonNote, IonText } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { chevronBack } from 'ionicons/icons';
import { RouterLink } from '@angular/router';

@Component({
  imports: [FormField, IonContent, IonText, IonInputPasswordToggle, IonInput, IonNote, IonButton, IonIcon, RouterLink],
  selector: 'app-cambiar-password',
  styleUrl: './cambiar-password.page.css',
  templateUrl: './cambiar-password.page.html',
})
export class CambiarPasswordPage {
  readonly authService = inject(AuthService);
  readonly #router = inject(Router);

  protected readonly error = signal<string | null>(null);

  readonly #passwordModel = signal({
    password_actual: '',
    password_nueva: '',
    password_repetida: '',
  });

  public readonly passwordForm = form(this.#passwordModel, (s) => {
    required(s.password_actual, { message: 'Ingresá tu contraseña actual.' });

    required(s.password_nueva, { message: 'Ingresá la contraseña nueva.' });
    minLength(s.password_nueva, 8, {
      message: 'La contraseña nueva debe tener al menos 8 caracteres.',
    });

    required(s.password_repetida, { message: 'Repetí la contraseña nueva.' });

    //validamos que coincidan
    validate(s.password_repetida, ({ value, valueOf }) => {
      if (value() !== valueOf(s.password_nueva)) {
        return { kind: 'noCoincide', message: 'Las contraseñas no coinciden.' };
      }
      return null;
    });
  });

  // Mostrar/ocultar cada campo por separado.
  public readonly verActual = signal(false);
  public readonly verNueva = signal(false);
  public readonly verRepetida = signal(false);

  public toggle(campo: { update: (fn: (v: boolean) => boolean) => void }) {
    campo.update((v) => !v);
  }

  public async submitForm(evento: Event) {
    evento.preventDefault();
    this.error.set(null);

    submit(this.passwordForm, async (f) => {
      const { password_actual, password_nueva } = f().value();
      try {
        await this.authService.cambiarPassword({ password_actual, password_nueva });
        await this.#router.navigateByUrl(this.authService.homeUrl());
      } catch (e) {
        this.error.set(this.#mensajeDeError(e));
      }
    });
  }

  #mensajeDeError(e: unknown): string {
    if (e instanceof HttpErrorResponse) {
      if (e.status === 0) return 'No se pudo conectar con el servidor.';
      if (e.status === 401) return 'La contraseña actual no es correcta.';
      return e.error?.message ?? 'Ocurrió un error inesperado.';
    }
    return 'Ocurrió un error inesperado.';
  }

  constructor() {
    addIcons({ chevronBack })
  }
}