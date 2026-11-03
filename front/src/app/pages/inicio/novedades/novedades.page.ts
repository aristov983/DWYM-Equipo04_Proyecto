import { Component, inject, resource } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import {
  IonRouterLink,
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
    DatePipe,
    // RouterLink aporta el input; IonRouterLink le suma la navegacion de Ionic
    // sobre elementos que no son <a>, como ion-card.
    RouterLink,
    IonRouterLink,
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
