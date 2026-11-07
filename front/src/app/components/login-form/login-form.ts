import { Component, output, signal } from '@angular/core';
import { form, FormField, required, minLength, maxLength, email } from '@angular/forms/signals';
import { Login } from '../../models/login';
import { IonInput, IonIcon, IonNote, IonButton } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { mail, lockClosed, eye, eyeOff } from 'ionicons/icons';

@Component({
  selector: 'app-login-form',
  imports: [FormField, IonInput, IonIcon, IonNote, IonButton],
  templateUrl: './login-form.html',
  styleUrl: './login-form.css',
})
export class LoginFormComponent {
  constructor() {
    addIcons({ mail, lockClosed, eye, eyeOff });
  }

  public readonly loginSubmit = output<Login>();

  readonly #loginModel = signal<Login>({
    email: '',
    password: '',
  });

  public readonly loginForm = form(this.#loginModel, (s) => {
    required(s.email, {
      message: 'Ingresá tu correo electrónico.',
    });

    email(s.email, {
      message: 'Ingresá un correo electrónico válido.',
    });

    maxLength(s.email, 120, {
      message: 'El email no puede tener más de 120 caracteres.',
    });

    required(s.password, {
      message: 'Ingresá una contraseña.',
    });

    minLength(s.password, 8, {
      message: 'La contraseña debe tener al menos 8 caracteres.',
    });
  });

  // Mostrar/ocultar la contraseña.
  public readonly verPassword = signal(false);

  public togglePassword(): void {
    this.verPassword.update((v) => !v);
  }

  public submitForm(event: Event): void {
    event.preventDefault();

    if (!this.loginForm().valid()) {
      this.loginForm().markAsTouched();
      return;
    }

    this.loginSubmit.emit(this.loginForm().value());
  }
}
