import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, resource } from '@angular/core';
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
import { RutinaService } from '../../../../services/rutina.service';
import { addIcons } from 'ionicons';
import { add, barbell, chevronBack } from 'ionicons/icons';
import { ErrorCargaComponent } from '../../../../components/error-carga/error-carga';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterLink,
    DatePipe,
    IonContent,
    IonList,
    IonItem,
    IonLabel,
    IonNote,
    IonButton,
    IonIcon,
    ErrorCargaComponent
  ],
  selector: 'app-entrenador-rutinas',
  styleUrl: './entrenador-rutinas.page.css',
  templateUrl: './entrenador-rutinas.page.html',
})
export class EntrenadorRutinasPage {
  readonly #rutinaService = inject(RutinaService);

  protected readonly rutinas = resource({
    loader: async () => this.#rutinaService.getMisPlantillas(),
    defaultValue: [], //siempre array como default value para evitar tener q chequear undefined en el template
  });

  public ionViewWillEnter(): void {
    this.rutinas.reload();
  }

  constructor() {
    addIcons({ add, barbell, chevronBack });
  }
}
