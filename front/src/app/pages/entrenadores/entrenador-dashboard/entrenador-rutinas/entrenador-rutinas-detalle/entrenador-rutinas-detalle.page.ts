import {
  ChangeDetectionStrategy,
  Component,
  input,
  inject,
  resource,
  computed,
} from '@angular/core';
import {
  IonButton,
  IonContent,
  IonIcon,
  IonItem,
  IonLabel,
  IonList,
  IonNote,
  IonThumbnail,
} from '@ionic/angular';
import { RutinaService } from '../../../../../services/rutina.service';
import { Router, RouterLink } from '@angular/router';
import { DiaConEjercicios, RutinaEjercicio } from '../../../../../models/rutina';
import { nombreDia } from '../../../../../models/dias';
import { addIcons } from 'ionicons';
import { chevronBack, barbell, calendar, personAdd } from 'ionicons/icons';
import { Location } from '@angular/common';
import { urlMedia } from '../../../../../models/media';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [IonContent, IonButton, IonIcon, IonItem, IonList, IonThumbnail, IonLabel, IonNote],
  selector: 'app-entrenador-rutinas-detalle',
  styleUrl: './entrenador-rutinas-detalle.page.css',
  templateUrl: './entrenador-rutinas-detalle.page.html',
})
export class EntrenadorRutinasDetallePage {
  public readonly id = input.required<number, string>({
    transform: (valor) => Number(valor),
  });

  readonly #rutinaService = inject(RutinaService);
  readonly #location = inject(Location);
  readonly #router = inject(Router);
  protected readonly urlMedia = urlMedia;

  protected readonly rutina = resource({
    params: () => ({ id: this.id() }),
    loader: async ({ params }) => this.#rutinaService.getPlantillaPorId(params.id),
  });

  protected readonly porDia = computed<DiaConEjercicios[]>(() => {
    const datos = this.rutina.value();
    if (!datos) return [];

    const grupos = new Map<number, RutinaEjercicio[]>();

    for (const ejercicio of datos.ejercicios) {
      const lista = grupos.get(ejercicio.dia_semana) ?? [];
      lista.push(ejercicio);
      grupos.set(ejercicio.dia_semana, lista);
    }

    return [...grupos.entries()]
      .sort(([a], [b]) => a - b)
      .map(([dia, ejercicios]) => ({
        dia,
        nombre: nombreDia(dia),
        ejercicios,
      }));
  });

  public ionViewWillEnter(): void {
    this.rutina.reload();
  }

  protected volver(): void {
    if (history.length > 1) {
      this.#location.back();
    } else {
      void this.#router.navigateByUrl('/entrenador/rutinas');
    }
  }

  constructor() {
    addIcons({ chevronBack });
  }
}
