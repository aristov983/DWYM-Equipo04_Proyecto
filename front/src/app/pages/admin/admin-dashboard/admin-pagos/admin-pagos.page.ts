import { Component, computed, inject, resource } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import {
  IonButton,
  IonCard,
  IonCardContent,
  IonCardHeader,
  IonCardTitle,
  IonContent,
  IonIcon,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { addCircle, alertCircle, cash, chevronBack, list } from 'ionicons/icons';
import { FinanzaService } from '../../../../services/finanza.service';
import { UsuarioService } from '../../../../services/usuario.service';
import { ErrorCargaComponent } from '../../../../components/error-carga/error-carga';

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
    IonCardTitle,
    IonContent,
    IonIcon,
    ErrorCargaComponent
  ],
  selector: 'app-admin-pagos',
  styleUrl: './admin-pagos.page.css',
  templateUrl: './admin-pagos.page.html',
})
export class AdminPagosPage {
  readonly #finanzaService = inject(FinanzaService);
  readonly #usuarioService = inject(UsuarioService);

  constructor() {
    addIcons({ addCircle, alertCircle, cash, chevronBack, list });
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

  //para el contador de la tarjeta "Pagos vencidos"
  protected readonly morososResource = resource({
    params: () => ({}),
    loader: () => this.#usuarioService.getSociosPorEstado('moroso'),
  });

  protected readonly chipPagos = computed(() => {
    const r = this.resumen();
    if (!r) return null;
    return `${r.total} ${r.total === 1 ? 'pago' : 'pagos'}`;
  });

  protected readonly chipMorosos = computed(() => {
    if (!this.morososResource.hasValue()) return null;
    const n = this.morososResource.value().length;
    return n === 0 ? 'Todos al día' : `${n} ${n === 1 ? 'moroso' : 'morosos'}`;
  });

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
    this.morososResource.reload();
  }
}
