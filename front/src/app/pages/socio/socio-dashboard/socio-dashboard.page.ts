import { Component, computed, inject, resource } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  IonButton,
  IonCard,
  IonCardContent,
  IonCardHeader,
  IonCardTitle,
  IonContent,
  IonIcon,
  IonItem,
  IonLabel,
  IonList,
  IonNote,
  IonSkeletonText,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { barbell, card, person, personCircle } from 'ionicons/icons';
import { AuthService } from '../../../services/auth.service';
import { FinanzaService } from '../../../services/finanza.service';
import { RutinaService } from '../../../services/rutina.service';

@Component({
  imports: [
    RouterLink,
    IonButton,
    IonCard,
    IonCardContent,
    IonCardHeader,
    IonCardTitle,
    IonContent,
    IonIcon,
    IonItem,
    IonLabel,
    IonList,
    IonNote,
    IonSkeletonText,
  ],
  selector: 'app-socio-dashboard',
  styleUrl: './socio-dashboard.page.css',
  templateUrl: './socio-dashboard.page.html',
})
export class SocioDashboardPage {
  protected readonly authService = inject(AuthService);
  readonly #rutinaService = inject(RutinaService);
  readonly #finanzaService = inject(FinanzaService);

  //sin dia_semana la api devuelve el dia de hoy
  protected readonly rutinaDeHoy = resource({
    loader: () => this.#rutinaService.getMisRutinasdia(),
    defaultValue: [],
  });

  // Objeto, no lista: sin defaultValue; se chequea con hasValue()
  protected readonly estadoCuenta = resource({
    loader: () => this.#finanzaService.getMiEstadoDeCuenta(),
  });

  protected readonly chipRutina = computed(() => {
    if (!this.rutinaDeHoy.hasValue()) return null;
    const n = this.rutinaDeHoy.value().length;
    return n === 0 ? 'Día de descanso' : `${n} ${n === 1 ? 'ejercicio' : 'ejercicios'} hoy`;
  });

  protected readonly chipPagos = computed(() => {
    if (!this.estadoCuenta.hasValue()) return null;
    switch (this.estadoCuenta.value().situacion) {
      case 'Al dia':
        return 'Al día';
      case 'Moroso':
        return 'Pago pendiente';
      default:
        return null; // 'Sin membresia'
    }
  });

  constructor() {
    addIcons({ barbell, card, person, personCircle });
  }

  // Las pages de Ionic no se destruyen al navegar: al volver, este hook (y no
  // ngOnInit) es el que corre, asi los datos se vuelven a pedir.
  public ionViewWillEnter(): void {
    this.rutinaDeHoy.reload();
    this.estadoCuenta.reload();
  }
}
