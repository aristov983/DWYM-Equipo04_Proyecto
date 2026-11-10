import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  resource,
  signal,
} from '@angular/core';
import { IonButton, IonContent, ViewWillEnter } from '@ionic/angular';
import { NovedadesLista } from '../../../components/novedades/novedades.lista';
import { NovedadService } from '../../../services/novedad.service';
import { AuthService } from '../../../services/auth.service';
import { RouterLink } from '@angular/router';
import { FooterComponent } from '../../../components/footer/footer';

@Component({
  imports: [IonContent, NovedadesLista, IonButton, RouterLink, FooterComponent],
  selector: 'app-inicio',
  styleUrl: './inicio.page.css',
  templateUrl: './inicio.page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class InicioPage implements ViewWillEnter {
  readonly authService = inject(AuthService);
  readonly #novedadService = inject(NovedadService);

  readonly #refreshTrigger = signal(0);


  protected readonly novedadResource = resource({
    defaultValue: [],
    params: () => this.#refreshTrigger(),
    loader: async () => this.#novedadService.getPublicadas(),
  });

  // En la portada van solo las tres mas recientes: la api ya las devuelve
  // ordenadas por fecha descendente.
  protected readonly ultimas = computed(() => this.novedadResource.value().slice(0, 3));

  ionViewWillEnter(): void {
    this.#refreshTrigger.update((n) => n + 1);
  }
}
