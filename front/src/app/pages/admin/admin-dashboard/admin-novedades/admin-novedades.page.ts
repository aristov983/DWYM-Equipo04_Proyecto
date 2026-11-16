import { Component, inject, resource, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import {
  AlertController,
  IonButton,
  IonChip,
  IonContent,
  IonIcon,
  IonItem,
  IonLabel,
  IonList,
  IonSkeletonText,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { add, create, eye, eyeOff, trash } from 'ionicons/icons';
import { Novedad } from '../../../../models/novedad';
import { NovedadService } from '../../../../services/novedad.service';
import { ErrorCargaComponent } from '../../../../components/error-carga/error-carga';

@Component({
  imports: [
    DatePipe,
    RouterLink,
    IonButton,
    IonChip,
    IonContent,
    IonIcon,
    IonItem,
    IonLabel,
    IonList,
    IonSkeletonText,
    ErrorCargaComponent
  ],
  selector: 'app-admin-novedades',
  styleUrl: './admin-novedades.page.css',
  templateUrl: './admin-novedades.page.html',
})
export class AdminNovedadesPage {
  readonly #novedadService = inject(NovedadService);
  readonly #alertController = inject(AlertController);

  protected readonly error = signal<string | null>(null);

  //getTodas trae tambien los borradores
  protected readonly novedades = resource({
    loader: () => this.#novedadService.getTodas(),
    defaultValue: [],
  });

  protected async alternarPublicada(novedad: Novedad) {
    this.error.set(null);

    try {
      await this.#novedadService.actualizar(novedad.id_novedad, {
        publicada: !novedad.publicada,
      });
      this.novedades.reload();
    } catch {
      this.error.set('No pudimos cambiar el estado de la novedad.');
    }
  }

  protected async eliminar(novedad: Novedad) {
    const alerta = await this.#alertController.create({
      header: 'Eliminar novedad',
      message: `Se va a borrar "${novedad.titulo}" de forma permanente.`,
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        { text: 'Eliminar', role: 'destructive' },
      ],
    });

    await alerta.present();
    const { role } = await alerta.onDidDismiss();
    if (role !== 'destructive') return;

    this.error.set(null);

    try {
      await this.#novedadService.eliminar(novedad.id_novedad);
      this.novedades.reload();
    } catch {
      this.error.set('No pudimos eliminar la novedad.');
    }
  }

  constructor() {
    addIcons({ add, create, eye, eyeOff, trash });
  }

  public ionViewWillEnter(): void {
    this.novedades.reload();
  }
}