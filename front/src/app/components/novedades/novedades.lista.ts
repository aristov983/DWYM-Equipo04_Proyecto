import { ChangeDetectionStrategy, Component, input, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import {
  IonButton,
  IonCard,
  IonCardContent,
  IonCardHeader,
  IonCardTitle,
  IonIcon,
  IonModal,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { close } from 'ionicons/icons';
import { NovedadPublica } from '../../models/novedad';

// La novedad abierta, con el tono de degradé que tenía en el listado.
type Seleccion = { novedad: NovedadPublica; tono: number };

@Component({
  imports: [
    DatePipe,
    IonButton,
    IonCard,
    IonCardHeader,
    IonCardTitle,
    IonCardContent,
    IonIcon,
    IonModal,
  ],
  selector: 'app-novedades-lista',
  styleUrl: './novedades.lista.css',
  templateUrl: './novedades.lista.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NovedadesLista {
  public readonly novedades = input.required<NovedadPublica[]>();

  // Dos señales a propósito: "abierta" controla el pop-up y "seleccion" guarda
  // el contenido. Así, al cerrar, el texto no desaparece durante la animación.
  protected readonly abierta = signal(false);
  protected readonly seleccion = signal<Seleccion | null>(null);

  protected abrir(novedad: NovedadPublica, indice: number): void {
    this.seleccion.set({ novedad, tono: indice % 3 });
    this.abierta.set(true);
  }

  constructor() {
    addIcons({ close });
  }
}
