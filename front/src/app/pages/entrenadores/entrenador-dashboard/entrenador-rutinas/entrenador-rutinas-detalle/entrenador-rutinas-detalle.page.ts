import {
  ChangeDetectionStrategy,
  Component,
  input,
  inject,
  resource,
  computed,
} from '@angular/core';
import { IonButton, IonContent, IonIcon, AlertController, ToastController } from '@ionic/angular';
import { RutinaService } from '../../../../../services/rutina.service';
import { Router, RouterLink } from '@angular/router';
import { DiaConEjercicios, RutinaEjercicio } from '../../../../../models/rutina';
import { nombreDia } from '../../../../../models/dias';
import { addIcons } from 'ionicons';
import { chevronBack, barbell, calendar, create, personAdd, trash } from 'ionicons/icons';
import { Location } from '@angular/common';
import { urlMedia } from '../../../../../models/media';
import { HttpErrorResponse } from '@angular/common/http';
import { ErrorCargaComponent } from '../../../../../components/error-carga/error-carga';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [IonContent, IonButton, IonIcon, RouterLink, ErrorCargaComponent],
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
  readonly #alertController = inject(AlertController);
  readonly #toastController = inject(ToastController);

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

  protected async eliminar(): Promise<void> {
    const alerta = await this.#alertController.create({
      header: 'Eliminar rutina',
      message: '¿Seguro que querés eliminar esta plantilla? No se puede deshacer.',
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        { text: 'Eliminar', role: 'destructive' },
      ],
    });

    await alerta.present();
    const { role } = await alerta.onDidDismiss();
    if (role !== 'destructive') return;

    try {
      await this.#rutinaService.eliminarRutina(this.id());
      await this.#avisar('Rutina eliminada.');
      await this.#router.navigateByUrl('/entrenador/rutinas');
    } catch (error: unknown) {
      const asignada = error instanceof HttpErrorResponse && error.status === 409;
      await this.#avisar(
        asignada
          ? 'No se puede eliminar: la rutina está asignada a algún socio.'
          : 'No pudimos eliminar la rutina.',
        'danger',
      );
    }
  }

  async #avisar(mensaje: string, color = 'success'): Promise<void> {
    const toast = await this.#toastController.create({
      message: mensaje,
      duration: 2500,
      color,
      position: 'bottom',
    });

    await toast.present();
  }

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
    addIcons({ barbell, calendar, chevronBack, create, personAdd, trash });
  }
}
