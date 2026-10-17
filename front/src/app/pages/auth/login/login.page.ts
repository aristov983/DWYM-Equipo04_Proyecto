import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LoginFormComponent } from '../../../components/login-form/login-form';
import { AuthService } from '../../../services/auth.service';
import { Login } from '../../../models/login';

@Component({
  imports: [RouterLink, LoginFormComponent],
  selector: 'app-login',
  styleUrl: './login.page.css',
  templateUrl: './login.page.html',
})
export class LoginPage {
  readonly #authService = inject(AuthService);

  public async onLogin(credentials: Login): Promise<void> {
    const respuesta = (await this.#authService.doLogin(credentials)) as {
      token: string;
    };

    console.log(respuesta);
    this.#authService.setToken(respuesta.token);

    const user = await this.#authService.fetchUser();

    this.#authService.setUser(user);
  }
}
