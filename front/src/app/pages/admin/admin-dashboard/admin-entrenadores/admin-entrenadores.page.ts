import { Component, computed, inject, resource, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { UsuarioService } from '../../../../services/usuario.service';
import { IonContent } from '@ionic/angular';

@Component({
  imports: [RouterLink, IonContent],
  selector: 'app-admin-entrenadores',
  styleUrl: './admin-entrenadores.page.css',
  templateUrl: './admin-entrenadores.page.html',
})
export class AdminEntrenadoresPage {
  readonly #usuarioService = inject(UsuarioService);

  protected readonly error = signal<string | null>(null);

  //GET/usuarios?rol=entrenador
  protected readonly entrenadoresResource = resource({
    defaultValue: { total: 0, page: 1, limit: 10, last_page: 1, usuarios: [] },
    params: () => ({}),
    loader: async () => this.#usuarioService.getUsuarios('entrenador'),
  });

  protected readonly entrenadores = computed(() => this.entrenadoresResource.value().usuarios);
  protected readonly total = computed(() => this.entrenadoresResource.value().total);

  // Baja logica: la api pone el entrenador en inactivo.
  protected async darDeBaja(id: number, nombre: string) {
    if (!confirm(`¿Dar de baja a ${nombre}?`)) return;

    this.error.set(null);

    try {
      await this.#usuarioService.darDeBajaEntrenador(id);
      this.entrenadoresResource.reload();
    } catch (e) {
      this.error.set(this.#mensajeDeError(e));
    }
  }

  #mensajeDeError(e: unknown): string {
    if (e instanceof HttpErrorResponse) {
      if (e.status === 0) return 'No se pudo conectar con el servidor.';
      if (e.status === 404) return 'No se encontró el entrenador.';
      return e.error?.message ?? 'Ocurrió un error inesperado.';
    }
    return 'Ocurrió un error inesperado.';
  }
  
  public ionViewWillEnter(): void {
    this.entrenadoresResource.reload();
  }
}
