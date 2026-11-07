import { Component, computed, inject, resource } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  IonCard,
  IonCardContent,
  IonCardHeader,
  IonCardTitle,
  IonContent,
  IonIcon,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { addCircle, barbell, people, personAdd } from 'ionicons/icons';
import { AuthService } from '../../../services/auth.service';
import { RutinaService } from '../../../services/rutina.service';
import { UsuarioService } from '../../../services/usuario.service';

@Component({
  imports: [RouterLink, IonCard, IonCardContent, IonCardHeader, IonCardTitle, IonContent, IonIcon],
  selector: 'app-entrenador-dashboard',
  styleUrl: './entrenador-dashboard.page.css',
  templateUrl: './entrenador-dashboard.page.html',
})
export class EntrenadorDashboardPage {
  protected readonly authService = inject(AuthService);
  readonly #rutinaService = inject(RutinaService);
  readonly #usuarioService = inject(UsuarioService);

  // Sin defaultValue a propósito: hasValue() es false mientras carga o si falla,
  // y así el contador no muestra "0" antes de tiempo.
  protected readonly rutinas = resource({
    loader: () => this.#rutinaService.getMisPlantillas(),
  });

  protected readonly socios = resource({
    loader: () => this.#usuarioService.getSociosDelEntrenador(false),
  });

  protected readonly chipRutinas = computed(() => {
    if (!this.rutinas.hasValue()) return null;
    const n = this.rutinas.value().length;
    return `${n} ${n === 1 ? 'rutina' : 'rutinas'}`;
  });

  protected readonly chipSocios = computed(() => {
    if (!this.socios.hasValue()) return null;
    const n = this.socios.value().length;
    return `${n} ${n === 1 ? 'socio' : 'socios'}`;
  });

  protected readonly chipSinRutina = computed(() => {
    if (!this.socios.hasValue()) return null;
    const n = this.socios.value().filter((s) => s.id_rutina === null).length;
    return n === 0 ? 'Todos con rutina' : `${n} sin rutina`;
  });

  constructor() {
    addIcons({ addCircle, barbell, people, personAdd });
  }

  // Las pages de Ionic no se destruyen al navegar: este hook vuelve a pedir los datos.
  public ionViewWillEnter(): void {
    this.rutinas.reload();
    this.socios.reload();
  }
}
