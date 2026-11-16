import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  resource,
  signal,
} from '@angular/core';
import { Location } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import {
  IonButton,
  IonContent,
  IonIcon,
  IonItem,
  IonLabel,
  IonList,
  IonNote,
  IonSearchbar,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { barbell, personCircle } from 'ionicons/icons';
import { UsuarioService } from '../../../../services/usuario.service';
import { ErrorCargaComponent } from '../../../../components/error-carga/error-carga';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterLink,
    IonContent,
    IonList,
    IonItem,
    IonLabel,
    IonNote,
    IonButton,
    IonIcon,
    IonSearchbar,
    ErrorCargaComponent
  ],
  selector: 'app-entrenador-socios',
  styleUrl: './entrenador-socios.page.css',
  templateUrl: './entrenador-socios.page.html',
})
export class EntrenadorSociosPage {
  readonly #usuarioService = inject(UsuarioService);
  readonly #location = inject(Location);
  readonly #router = inject(Router);

  // solo_mios = true: solo los socios con una rutina mia activa.
  protected readonly socios = resource({
    loader: async () => this.#usuarioService.getSociosDelEntrenador(true),
    defaultValue: [],
  });

  protected readonly busqueda = signal('');

  protected volver(): void {
    if (history.length > 1) {
      this.#location.back();
    } else {
      void this.#router.navigateByUrl('/entrenador');
    }
  }

  protected readonly filtrados = computed(() => {
    const texto = this.busqueda().trim().toLowerCase();
    const lista = this.socios.value();

    if (!texto) return lista;

    return lista.filter((s) =>
      `${s.nombre} ${s.apellido} ${s.email}`.toLowerCase().includes(texto),
    );
  });

  public ionViewWillEnter(): void {
    this.socios.reload();
  }

  constructor() {
    addIcons({ barbell, personCircle });
  }
}
