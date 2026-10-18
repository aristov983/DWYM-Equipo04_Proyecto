import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterOutlet } from '@angular/router';
import { AuthService } from './services/auth.service';

@Component({
  imports: [RouterOutlet, RouterLink],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {
  protected readonly title = signal('front');

  private readonly authService = inject(AuthService);
  readonly #router = inject(Router);

  protected async logout(): Promise<void> {
    this.authService.logout();
    await this.#router.navigateByUrl('/inicio');
  }
}
