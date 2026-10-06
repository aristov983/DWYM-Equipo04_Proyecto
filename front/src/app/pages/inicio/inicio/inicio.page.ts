import { Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  imports: [RouterLink],
  selector: 'app-inicio',
  styleUrl: './inicio.page.css',
  templateUrl: './inicio.page.html',
})
export class InicioPage {
  protected readonly activeSection = signal<
    'auth' | 'admin' | 'socio' | 'entrenadores' | null
  >(null);

  protected toggleSection(
    section: 'auth' | 'admin' | 'socio' | 'entrenadores',
  ): void {
    this.activeSection.update((current) =>
      current === section ? null : section,
    );
  }
}
