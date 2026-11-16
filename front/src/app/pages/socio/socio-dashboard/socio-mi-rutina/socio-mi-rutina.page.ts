import { Component, computed, inject, resource, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { IonContent, IonButton, IonIcon, IonSegment, IonLabel, IonSegmentButton } from '@ionic/angular';
import { RutinaService } from '../../../../services/rutina.service';
import { EjercicioDelDia } from '../../../../models/rutina';
import { urlMedia } from '../../../../models/media';
import { RouterLink } from '@angular/router';
import { addIcons } from 'ionicons';
import { barbell, chevronBack } from 'ionicons/icons';
import { ErrorCargaComponent } from '../../../../components/error-carga/error-carga';

const DIAS = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];

@Component({
  imports: [RouterLink, IonContent, IonButton, IonIcon, IonSegment, IonLabel, IonSegmentButton, ErrorCargaComponent],
  selector: 'app-socio-mi-rutina',
  styleUrl: './socio-mi-rutina.page.css',
  templateUrl: './socio-mi-rutina.page.html',
})
export class SocioMiRutinaPage {
  readonly #rutinaService = inject(RutinaService);

  protected readonly dias = DIAS;

  protected readonly diaSeleccionado = signal(new Date().getDay() || 7);

  protected readonly urlMedia = urlMedia;

  protected readonly diaActual = computed(() => DIAS[this.diaSeleccionado() - 1]);

  protected readonly ejerciciosResource = resource({
    defaultValue: [] as EjercicioDelDia[],
    params: () => ({ dia: this.diaSeleccionado() }),
    loader: ({ params }) => this.#rutinaService.getMisRutinasdia(params.dia),
  });

  protected readonly ejercicios = computed(() =>
    [...this.ejerciciosResource.value()].sort((a, b) => a.orden - b.orden),
  );
  protected readonly nombreRutina = computed(() => this.ejercicios()[0]?.rutina ?? null);
  protected readonly error = computed(() => {
    const e = this.ejerciciosResource.error();
    return e instanceof HttpErrorResponse
      ? (e.error?.message ?? 'No se pudo cargar la rutina.')
      : e
        ? 'No se pudo cargar la rutina.'
        : null;
  });

  protected cambiarDia(dia: number) {
    this.diaSeleccionado.set(dia);
  }

  public ionViewWillEnter(): void {
    this.ejerciciosResource.reload();
  }

  constructor() {
    addIcons({ barbell, chevronBack });
  }
}
