import { Component, computed, inject, resource, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { UsuarioService } from '../../../../services/usuario.service';
import { IonContent } from '@ionic/angular';

@Component({
  imports: [RouterLink, IonContent],
  selector: 'app-admin-socios',
  styleUrl: './admin-socios.page.css',
  templateUrl: './admin-socios.page.html',
})
export class AdminSociosPage {
  readonly #usuarioService = inject(UsuarioService);

  protected readonly error = signal<string | null>(null);

  //GET/usuario?rol=socio
  protected readonly sociosResource = resource({
    defaultValue: { total: 0, usuarios: [] },
    params: () => ({}),
    loader: async () => this.#usuarioService.getUsuarios('socio'),
  });

  protected readonly socios = computed(() => this.sociosResource.value().usuarios);
  protected readonly total = computed(() => this.sociosResource.value().total);

  //baja logica
  protected async darDeBaja(id: number, nombre: string) {
    if (!confirm(`¿Dar de baja a ${nombre}? Se cancelará su membresía activa.`)) return;

    this.error.set(null);

    try {
      await this.#usuarioService.darDeBajaSocio(id);
      this.sociosResource.reload();
    } catch (e) {
      this.error.set(this.#mensajeDeError(e));
    }
  }

  #mensajeDeError(e: unknown): string {
    if (e instanceof HttpErrorResponse) {
      if (e.status === 0) return 'No se pudo conectar con el servidor.';
      if (e.status === 404) return 'No se encontró el socio.';
      return e.error?.message ?? 'Ocurrió un error inesperado.';
    }
    return 'Ocurrió un error inesperado.';
  }
}
