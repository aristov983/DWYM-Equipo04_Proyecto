import { inject, Service, signal } from '@angular/core';
import { environment } from '../../environments/environment';
import { HttpClient } from '@angular/common/http';
import { UsuarioAuth } from '../models/usuario-auth';
import { Login } from '../models/login';
import { firstValueFrom } from 'rxjs';
import { Usuario } from '../models/usuario';

@Service()
export class AuthService {
  readonly #baseUrl = environment.apiUrl + '/auth';
  readonly #httpClient = inject(HttpClient);
  readonly #token = signal<string | null>(null);

  readonly #user = signal<UsuarioAuth | null>(null);

  public readonly token = this.#token.asReadonly();
  public readonly user = this.#user.asReadonly();

  public setToken(token: string | null) {
    this.#token.set(token);
  }

  public setUser(usuario: UsuarioAuth | null) {
    this.#user.set(usuario);
  }

  public async doLogin(data: Login) {
    return firstValueFrom(this.#httpClient.post(this.#baseUrl + '/login', data));
  }

  public async fetchUser(): Promise<UsuarioAuth> {
    return firstValueFrom(this.#httpClient.get<UsuarioAuth>(`${this.#baseUrl}/me`));
  }
}
