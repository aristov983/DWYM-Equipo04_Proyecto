import { Component, computed, inject, resource } from '@angular/core';
import { RouterLink } from '@angular/router';
import { UsuarioService } from '../../../../services/usuario.service';

@Component({
  imports: [RouterLink],
  selector: 'app-admin-socios',
  styleUrl: './admin-socios.page.css',
  templateUrl: './admin-socios.page.html',
})
export class AdminSociosPage {
  readonly #usuarioService = inject(UsuarioService);

  //GET/usuario?rol=socio
  protected readonly sociosResource = resource({
    defaultValue: { total: 0, usuarios: [] },
    params: () => ({}),
    loader: async () => this.#usuarioService.getUsuarios('socio'),
  });

  protected readonly socios = computed(() => this.sociosResource.value().usuarios);
  protected readonly total = computed(() => this.sociosResource.value().total);
}