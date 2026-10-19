import { Component, computed, inject, resource } from '@angular/core';
import { RouterLink } from '@angular/router';
import { UsuarioService } from '../../../../services/usuario.service';

@Component({
  imports: [RouterLink],
  selector: 'app-admin-entrenadores',
  styleUrl: './admin-entrenadores.page.css',
  templateUrl: './admin-entrenadores.page.html',
})
export class AdminEntrenadoresPage {
  readonly #usuarioService = inject(UsuarioService);

  protected readonly entrenadoresResource = resource({
    defaultValue: { total: 0, usuarios: [] },
    params: () => ({}),
    loader: async () => this.#usuarioService.getUsuarios('entrenador'),
  });

  protected readonly entrenadores = computed(() => this.entrenadoresResource.value().usuarios);
  protected readonly total = computed(() => this.entrenadoresResource.value().total);
}