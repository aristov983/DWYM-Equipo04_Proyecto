import { Component, inject, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import {
  FormField,
  form,
  email as emailValidator,
  maxLength,
  required,
  submit,
} from '@angular/forms/signals';
import { AuthService } from '../../../services/auth.service';
import { IonButton, IonContent, IonIcon, IonInput, IonNote, IonText } from '@ionic/angular';
import { RouterLink } from '@angular/router';
import { addIcons } from 'ionicons';
import { chevronBack } from 'ionicons/icons';

@Component({
  imports: [FormField, IonContent, RouterLink, IonNote, IonButton, IonText, IonInput, IonIcon],
  selector: 'app-recuperar-password',
  styleUrl: './recuperar-password.page.css',
  templateUrl: './recuperar-password.page.html',
})
export class RecuperarPasswordPage {
  readonly #authService = inject(AuthService);

  protected readonly error = signal<string | null>(null);
  protected readonly enviado = signal(false);

  readonly #model = signal({ email: '' });

  protected readonly recuperarForm = form(this.#model, (s) => {
    required(s.email, { message: 'Ingresá tu email.' });
    emailValidator(s.email, { message: 'Ingresá un email válido.' });
    maxLength(s.email, 120, { message: 'El email no puede tener más de 120 caracteres.' });
  });

  protected submitForm(evento: Event) {
    evento.preventDefault();
    this.error.set(null);

    submit(this.recuperarForm, async (f) => {
      try {
        await this.#authService.pedirRecuperacion(f().value().email);
        this.enviado.set(true);
      } catch (e) {
        this.error.set(
          e instanceof HttpErrorResponse && e.status === 0
            ? 'No se pudo conectar con el servidor.'
            : 'Ocurrió un error inesperado.',
        );
      }
    });
  }

  constructor(){
    addIcons({ chevronBack })
  }
}