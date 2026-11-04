import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import {
  IonCard,
  IonCardContent,
  IonCardHeader,
  IonCardTitle,
  IonRouterLink,
} from '@ionic/angular';
import { NovedadPublica } from '../../models/novedad';

@Component({
  imports: [
    DatePipe,
    RouterLink,
    IonRouterLink,
    IonCard,
    IonCardHeader,
    IonCardTitle,
    IonCardContent,
  ],
  selector: 'app-novedades-lista',
  styleUrl: './novedades.lista.css',
  templateUrl: './novedades.lista.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NovedadesLista {
  public readonly novedades = input.required<NovedadPublica[]>();
}
