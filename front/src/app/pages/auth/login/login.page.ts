import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { LoginFormComponent } from '../../../components/login-form/login-form';
import { AuthService } from '../../../services/auth.service';
import { Login } from '../../../models/login';
import { HttpErrorResponse } from '@angular/common/http';
import { IonCard, IonCardContent, IonCardHeader, IonCardSubtitle, IonCardTitle, IonContent, IonText } from '@ionic/angular';

@Component({
  imports: [RouterLink, LoginFormComponent, IonContent, IonCard, IonCardHeader, IonCardTitle, IonCardSubtitle, IonCardContent, IonText],
  selector: 'app-login',
  styleUrl: './login.page.css',
  templateUrl: './login.page.html',
})
export class LoginPage {
  readonly #authService = inject(AuthService);
  readonly #router = inject(Router);

  protected readonly error = signal<string | null>(null);

  public async onLogin(credentials: Login): Promise<void> {
    this.error.set(null);

    try {
      const respuesta = await this.#authService.doLogin(credentials);
      this.#authService.setToken((respuesta as { token: string }).token);

      const user = await this.#authService.fetchUser();
      this.#authService.setUser(user);

      // Segun el rol
      await this.#router.navigateByUrl(this.#authService.homeUrl());
    } catch (e) {
      this.#authService.logout();
      this.error.set(this.#mensajeDeError(e));
    }
  }

  #mensajeDeError(e: unknown): string {
    if (e instanceof HttpErrorResponse) {
      if (e.status === 0) return 'No se pudo conectar con el servidor.';
      if (e.status === 401) return 'Email o contraseña incorrectos.';
      return e.error?.message ?? 'Ocurrió un error inesperado.';
    }
    return 'Ocurrió un error inesperado.';
  }
}
