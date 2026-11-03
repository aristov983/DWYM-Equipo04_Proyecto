import { Component, computed, inject, resource } from '@angular/core';
import { IonContent } from '@ionic/angular';
import { DecimalPipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { RouterLink } from '@angular/router';
import { UsuarioService } from '../../../../../services/usuario.service';
import { SocioEstado } from '../../../../../models/socio';

@Component({
  imports: [IonContent, RouterLink, DecimalPipe],
  selector: 'app-admin-pagos-vencidos',
  styleUrl: './admin-pagos-vencidos.page.css',
  templateUrl: './admin-pagos-vencidos.page.html',
})
export class AdminPagosVencidosPage {
  readonly #usuarioService = inject(UsuarioService);

  protected readonly morososResource = resource({
    defaultValue: [] as SocioEstado[],
    params: () => ({}),
    loader: async () => this.#usuarioService.getSociosPorEstado('moroso'),
  });

  protected readonly morosos = computed(() => this.morososResource.value());
  protected readonly error = computed(() => {
    const e = this.morososResource.error();
    return e ? this.#mensajeDeError(e) : null;
  });

  #mensajeDeError(e: unknown): string {
    if (e instanceof HttpErrorResponse) {
      if (e.status === 0) return 'No se pudo conectar con el servidor.';
      return e.error?.message ?? 'Ocurrió un error inesperado.';
    }
    return 'Ocurrió un error inesperado.';
  }

  public ionViewWillEnter(): void {
    this.morososResource.reload();
  }
}
