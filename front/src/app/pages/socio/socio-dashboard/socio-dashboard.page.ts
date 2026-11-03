import { Component, inject, resource } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  IonButton,
  IonCard,
  IonCardContent,
  IonCardHeader,
  IonCardSubtitle,
  IonCardTitle,
  IonCol,
  IonContent,
  IonGrid,
  IonIcon,
  IonItem,
  IonLabel,
  IonList,
  IonNote,
  IonRow,
  IonSkeletonText,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { arrowForward, barbell, card, person, personCircle } from 'ionicons/icons';
import { AuthService } from '../../../services/auth.service';
import { RutinaService } from '../../../services/rutina.service';

@Component({
  imports: [
    RouterLink,
    IonButton,
    IonCard,
    IonCardContent,
    IonCardHeader,
    IonCardSubtitle,
    IonCardTitle,
    IonCol,
    IonContent,
    IonGrid,
    IonIcon,
    IonItem,
    IonLabel,
    IonList,
    IonNote,
    IonRow,
    IonSkeletonText,
  ],
  selector: 'app-socio-dashboard',
  styleUrl: './socio-dashboard.page.css',
  templateUrl: './socio-dashboard.page.html',
})
export class SocioDashboardPage {
  protected readonly authService = inject(AuthService);
  readonly #rutinaService = inject(RutinaService);

  //sin dia_semana la api devuelve el dia de hoy
  protected readonly rutinaDeHoy = resource({
    loader: () => this.#rutinaService.getMisRutinasdia(),
    defaultValue: [],
  });

  constructor() {
    addIcons({ arrowForward, barbell, card, person, personCircle });
  }

  // Las pages de Ionic no se destruyen al navegar: al volver, este hook (y no
  // ngOnInit) es el que corre, asi los datos se vuelven a pedir.
  public ionViewWillEnter(): void {
    this.rutinaDeHoy.reload();
  }
}