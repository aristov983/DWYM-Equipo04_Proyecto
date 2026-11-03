import { computed, inject, Service, signal } from '@angular/core';
import { environment } from '../../environments/environment';
import { HttpClient } from '@angular/common/http';
import { RolUsuario } from '../models/usuario-auth';
import { CambiarPassword, Login, LoginResponse } from '../models/login';
import { firstValueFrom } from 'rxjs';
import { Usuario } from '../models/usuario';

// A qué página va cada rol después de iniciar sesión
const RUTA_INICIO: Record<RolUsuario, string> = {
  administrador: '/admin',
  entrenador: '/entrenador',
  socio: '/socio',
};

@Service()
export class AuthService {
  readonly #baseUrl = environment.apiUrl + '/auth';
  readonly #httpClient = inject(HttpClient);
  readonly #token = signal<string | null>(null);

  readonly #user = signal<Usuario | null>(null);
  public readonly user = this.#user.asReadonly();

  public readonly token = this.#token.asReadonly();

  public readonly isAuthenticated = computed(() => this.#user() !== null);

  // Página de inicio del usuario logueado (o /login si no hay sesión)
  public readonly homeUrl = computed(() => {
    const usuario = this.#user();
    return usuario ? RUTA_INICIO[usuario.rol] : '/login';
  });

  public setToken(token: string | null) {
    this.#token.set(token);
  }

  public setUser(usuario: Usuario | null) {
    this.#user.set(usuario);
  }

  public async doLogin(data: Login) {
    return firstValueFrom(this.#httpClient.post(this.#baseUrl + '/login', data));
  }

  public async cambiarPassword(data: CambiarPassword) {
    return firstValueFrom(this.#httpClient.patch(this.#baseUrl + '/password', data));
  }

  public async fetchUser(): Promise<Usuario> {
    return firstValueFrom(this.#httpClient.get<Usuario>(`${this.#baseUrl}/me`));
  }

  // No invoca la API: solo descarta la sesión en el front
  public logout() {
    this.#token.set(null);
    this.#user.set(null);
  }

  public async pedirRecuperacion(email: string) {
    return firstValueFrom(this.#httpClient.post(`${this.#baseUrl}/recuperar-password`, { email }));
  }

  public async restablecerPassword(token: string, passwordNueva: string) {
    return firstValueFrom(
      this.#httpClient.post(`${this.#baseUrl}/restablecer-password`, {
        token,
        password_nueva: passwordNueva,
      }),
    );
  }
}
