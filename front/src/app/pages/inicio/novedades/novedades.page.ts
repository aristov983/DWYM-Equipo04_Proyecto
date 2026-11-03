import { Component, inject, resource } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import {
  IonCard,
  IonCardContent,
  IonCardHeader,
  IonCardSubtitle,
  IonCardTitle,
  IonContent,
} from '@ionic/angular';
import { NovedadService } from '../../../services/novedad.service';

@Component({
  imports: [
    RouterLink,
    DatePipe,
    IonContent,
    IonCard,
    IonCardHeader,
    IonCardTitle,
    IonCardSubtitle,
    IonCardContent,
  ],
  selector: 'app-novedades',
  styleUrl: './novedades.page.css',
  templateUrl: './novedades.page.html',
})
export class NovedadesPage {
  readonly #novedadService = inject(NovedadService);

  // Ruta publica: solo las novedades publicadas, sin token.
  protected readonly novedadResource = resource({
    defaultValue: [],
    params: () => ({}),
    loader: async () => this.#novedadService.getPublicadas(),
  });
}
