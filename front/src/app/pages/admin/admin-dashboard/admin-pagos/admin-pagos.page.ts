import { Component, computed, inject, resource } from '@angular/core';
import { DecimalPipe } from '@angular/common';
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
  IonRow,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { addCircle, calendar, cash, chevronBack, list, receipt } from 'ionicons/icons';
import { FinanzaService } from '../../../../services/finanza.service';

type ResumenPagos = {
  total: number;
  montoTotal: number;
  totalMes: number;
  montoMes: number;
};

@Component({
  imports: [
    RouterLink,
    DecimalPipe,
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
    IonRow,
  ],
  selector: 'app-admin-pagos',
  styleUrl: './admin-pagos.page.css',
  templateUrl: './admin-pagos.page.html',
})
export class AdminPagosPage {
  readonly #finanzaService = inject(FinanzaService);

  constructor() {
    addIcons({ addCircle, calendar, cash, chevronBack, list, receipt });
  }

  //No hace falta traer los pagos: con limit=1 la api igual devuelve total y monto_total
  //de todo lo que cumple el filtro. Dos pedidos: histórico y mes actual.
  protected readonly resumenResource = resource({
    params: () => ({}),
    loader: async (): Promise<ResumenPagos> => {
      const [historico, delMes] = await Promise.all([
        this.#finanzaService.getPagos({ page: 1, limit: 1 }),
        this.#finanzaService.getPagos({ page: 1, limit: 1, fecha_desde: this.#inicioDeMes() }),
      ]);

      return {
        total: historico.total,
        montoTotal: historico.monto_total,
        totalMes: delMes.total,
        montoMes: delMes.monto_total,
      };
    },
  });

  protected readonly resumen = computed(() =>
    this.resumenResource.hasValue() ? this.resumenResource.value() : undefined,
  );

  //Primer día del mes en hora LOCAL (YYYY-MM-01). Con toISOString() saldría en UTC y, de
  //noche en Uruguay, podría caer en el mes siguiente.
  #inicioDeMes(): string {
    const hoy = new Date();
    const mes = String(hoy.getMonth() + 1).padStart(2, '0');
    return `${hoy.getFullYear()}-${mes}-01`;
  }

  //las pages de Ionic no se destruyen al navegar: al volver de registrar un pago se recarga
  public ionViewWillEnter(): void {
    this.resumenResource.reload();
  }
}
