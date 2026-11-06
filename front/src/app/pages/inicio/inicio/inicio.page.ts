import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  resource,
  signal,
} from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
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
  readonly #sanitizer = inject(DomSanitizer);

  readonly #refreshTrigger = signal(0);

  protected readonly direccion = 'Artigas 1251, 50000 Salto, Uruguay';

  // La URL es fija (no viene de usuario ni de la api), por eso es seguro confiar en ella.
  protected readonly mapaUrl = this.#sanitizer.bypassSecurityTrustResourceUrl(
    `https://www.google.com/maps?q=${encodeURIComponent(this.direccion)}&output=embed`,
  );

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
