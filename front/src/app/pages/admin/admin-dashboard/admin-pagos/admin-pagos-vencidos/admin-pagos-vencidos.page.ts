import { Component, computed, inject, resource } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { RouterLink } from '@angular/router';
import {
  IonButton,
  IonContent,
  IonIcon,
  IonItem,
  IonLabel,
  IonList,
  IonNote,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { alertCircle, chevronBack } from 'ionicons/icons';
import { UsuarioService } from '../../../../../services/usuario.service';
import { SocioEstado } from '../../../../../models/socio';
import { ErrorCargaComponent } from '../../../../../components/error-carga/error-carga';

@Component({
  imports: [
    RouterLink,
    DecimalPipe,
    IonContent,
    IonButton,
    IonIcon,
    IonItem,
    IonLabel,
    IonList,
    IonNote,
    ErrorCargaComponent
  ],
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

  protected readonly morosos = computed(() =>
    this.morososResource.hasValue() ? this.morososResource.value() : [],
  );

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

  constructor() {
    addIcons({ alertCircle, chevronBack });
  }
}
