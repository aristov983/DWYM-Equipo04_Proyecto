import { Component, computed, inject, resource } from '@angular/core';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import {
  IonButton,
  IonCard,
  IonCardContent,
  IonCardHeader,
  IonCardTitle,
  IonChip,
  IonContent,
  IonIcon,
  IonItem,
  IonLabel,
  IonList,
  IonNote,
  IonSkeletonText,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import {
  alertCircle,
  calendar,
  card,
  cash,
  checkmarkCircle,
  chevronBack,
  pricetag,
  receipt,
  wallet,
} from 'ionicons/icons';
import { FinanzaService } from '../../../../services/finanza.service';

@Component({
  imports: [
    CurrencyPipe,
    DatePipe,
    IonButton,
    IonCard,
    IonCardContent,
    IonCardHeader,
    IonCardTitle,
    IonChip,
    IonContent,
    IonIcon,
    IonItem,
    IonLabel,
    IonList,
    IonNote,
    IonSkeletonText,
    RouterLink,
  ],
  selector: 'app-socio-pagos',
  styleUrl: './socio-pagos.page.css',
  templateUrl: './socio-pagos.page.html',
})
export class SocioPagosPage {
  readonly #finanzaService = inject(FinanzaService);

  //es un objeto, no una lista: no lleva defaultValue, se chequea con hasValue()
  protected readonly estado = resource({
    loader: () => this.#finanzaService.getMiEstadoDeCuenta(),
  });

  protected readonly colorSituacion = computed(() => {
    switch (this.estado.value()?.situacion) {
      case 'Al dia':
        return 'success';
      case 'Moroso':
        return 'danger';
      default:
        return 'medium';
    }
  });

  //dias que faltan para el vencimiento: negativo si ya vencio
  protected readonly diasRestantes = computed(() => {
    const vencimiento = this.estado.value()?.fecha_vencimiento;
    if (!vencimiento) return null;

    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);
    const fin = new Date(`${vencimiento}T00:00:00`);

    return Math.round((fin.getTime() - hoy.getTime()) / 86400000);
  });

  public ionViewWillEnter(): void {
    this.estado.reload();
  }

  constructor() {
    addIcons({
      alertCircle,
      calendar,
      card,
      cash,
      checkmarkCircle,
      chevronBack,
      pricetag,
      receipt,
      wallet,
    });
  }
}
