import { ChangeDetectionStrategy, Component, inject, resource, signal } from '@angular/core';
import { IonContent, ViewWillEnter, IonSpinner } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { refresh } from 'ionicons/icons';
import { NovedadService } from '../../../services/novedad.service';
import { NovedadesLista } from '../../../components/novedades/novedades.lista';
import { ErrorCargaComponent } from '../../../components/error-carga/error-carga';

@Component({
  imports: [
    NovedadesLista,
    IonContent,
    IonSpinner,
    ErrorCargaComponent
],
  selector: 'app-novedades',
  styleUrl: './novedades.page.css',
  templateUrl: './novedades.page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NovedadesPage implements ViewWillEnter {
  readonly #novedadService = inject(NovedadService);

  // BUGFIX: ISSUE #72
  // Signal contador para forzar la invalidez del recurso al entrar a la vista
  readonly #refreshTrigger = signal(0);

  // Ruta publica: solo las novedades publicadas, sin token.
  protected readonly novedadResource = resource({
    defaultValue: [],
    // Al incluir #refreshTrigger en los params, cualquier cambio en la Signal
    // re-disparará automáticamente el loader
    params: () => this.#refreshTrigger(),
    loader: async () => this.#novedadService.getPublicadas(),
  });

  public refresh() {
    this.#refreshTrigger.update((n) => n + 1);
  }
  //ion-router-outlet complica y no actualiza la pagina y el resource se corre una vez sola y si tenes cambios no se ven
  ionViewWillEnter() {
    this.#refreshTrigger.update((n) => n + 1);
  }

  constructor() {
    addIcons({ refresh });
  }
}
