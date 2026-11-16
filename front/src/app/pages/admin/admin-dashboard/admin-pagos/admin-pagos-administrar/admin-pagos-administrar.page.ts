import {
  Component,
  computed,
  inject,
  linkedSignal,
  resource,
  signal,
  WritableSignal,
} from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import {
  IonAccordion,
  IonAccordionGroup,
  IonButton,
  IonContent,
  IonIcon,
  IonInput,
  IonItem,
  IonLabel,
  IonList,
  IonNote,
  IonProgressBar,
  IonSelect,
  IonSelectOption,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { chevronBack, chevronForward, receipt, search } from 'ionicons/icons';
import { FinanzaService } from '../../../../../services/finanza.service';
import { UsuarioService } from '../../../../../services/usuario.service';
import { MetodoPago, PagoListado } from '../../../../../models/pago';
import { SocioEstado } from '../../../../../models/socio';
import { ErrorCargaComponent } from '../../../../../components/error-carga/error-carga';

const LISTADO_VACIO: PagoListado = {
  total: 0,
  monto_total: 0,
  page: 1,
  limit: 10,
  last_page: 1,
  pagos: [],
};

const METODOS: Record<MetodoPago, string> = {
  efectivo: 'Efectivo',
  tarjeta: 'Tarjeta',
  transferencia: 'Transferencia',
  otro: 'Otro',
};

@Component({
  imports: [
    RouterLink,
    DecimalPipe,
    IonAccordion,
    IonAccordionGroup,
    IonButton,
    IonContent,
    IonIcon,
    IonInput,
    IonItem,
    IonLabel,
    IonList,
    IonNote,
    IonProgressBar,
    IonSelect,
    IonSelectOption,
    ErrorCargaComponent
  ],
  selector: 'app-admin-pagos-administrar',
  styleUrl: 'admin-pagos-administrar.page.css',
  templateUrl: './admin-pagos-administrar.page.html',
})
export class AdminPagosAdministrarPage {
  readonly #finanzaService = inject(FinanzaService);
  readonly #usuarioService = inject(UsuarioService);

  protected readonly metodos = METODOS;

  //lo que el usuario puede cambiar (cada cambio vuelve a pedir los datos a la api)
  protected readonly page = signal(1);
  protected readonly limit = signal(10);
  protected readonly idSocio = signal(''); //'' = todos
  protected readonly idMembresia = signal(''); //'' = todas
  protected readonly fechaDesde = signal('');
  protected readonly fechaHasta = signal('');

  // Las fechas ISO (YYYY-MM-DD) se pueden comparar como texto.
  protected readonly rangoValido = computed(
    () => !this.fechaDesde() || !this.fechaHasta() || this.fechaDesde() <= this.fechaHasta(),
  );

  //la api espera un entero: si escriben otra cosa no pedimos nada (respondería 400)
  protected readonly idMembresiaValido = computed(() => /^([1-9]\d*)?$/.test(this.idMembresia()));

  protected readonly filtrosValidos = computed(
    () => this.rangoValido() && this.idMembresiaValido(),
  );

  //opciones del filtro por socio
  protected readonly sociosResource = resource({
    defaultValue: [] as SocioEstado[],
    params: () => ({}),
    loader: async () => {
      const [alDia, morosos] = await Promise.all([
        this.#usuarioService.getSociosPorEstado('al_dia'),
        this.#usuarioService.getSociosPorEstado('moroso'),
      ]);
      return [...alDia, ...morosos].sort((a, b) => a.apellido.localeCompare(b.apellido));
    },
  });

  //GET /finanzas/pagos?page=1&limit=10&id_socio=...&fecha_desde=...
  protected readonly pagosResource = resource({
    defaultValue: LISTADO_VACIO,
    // Si los filtros son inválidos devolvemos undefined: el resource queda en reposo
    // y no hace la petición.
    params: () =>
      this.filtrosValidos()
        ? {
            page: this.page(),
            limit: this.limit(),
            idSocio: this.idSocio(),
            idMembresia: this.idMembresia(),
            fechaDesde: this.fechaDesde(),
            fechaHasta: this.fechaHasta(),
          }
        : undefined,
    loader: ({ params }) =>
      this.#finanzaService.getPagos({
        page: params.page,
        limit: params.limit,
        id_socio: params.idSocio ? Number(params.idSocio) : undefined,
        id_membresia: params.idMembresia ? Number(params.idMembresia) : undefined,
        fecha_desde: params.fechaDesde,
        fecha_hasta: params.fechaHasta,
      }),
  });

  // Mientras llega una página nueva el resource no tiene valor: nos quedamos con el último
  // listado recibido para que la lista no parpadee ni se vacíe al cambiar de página.
  protected readonly listado = linkedSignal<PagoListado | undefined, PagoListado>({
    source: () => (this.pagosResource.hasValue() ? this.pagosResource.value() : undefined),
    computation: (nuevo, anterior) => nuevo ?? anterior?.value ?? LISTADO_VACIO,
  });

  protected readonly pagos = computed(() => this.listado().pagos);
  protected readonly total = computed(() => this.listado().total);
  protected readonly montoTotal = computed(() => this.listado().monto_total);
  protected readonly lastPage = computed(() => this.listado().last_page);

  // Las pages de Ionic no se destruyen al navegar: al volver de "Registrar pago" este hook
  // (y no ngOnInit) es el que corre, así el listado se actualiza.
  public ionViewWillEnter(): void {
    this.sociosResource.reload();
    this.pagosResource.reload();
  }

  //los eventos de ionic (ionInput, ionChange) traen el valor en event.detail.value
  protected valorDe(evento: Event): string {
    const valor = (evento as CustomEvent).detail?.value;
    return valor == null ? '' : String(valor);
  }

  //cambia un filtro y vuelve a la página 1 (si no, podríamos quedar en una página que ya no existe)
  protected cambiar(filtro: WritableSignal<string>, valor: string): void {
    filtro.set(valor.trim());
    this.page.set(1);
  }

  //el select usa 'todos' porque ion-select no maneja bien un value vacío
  protected cambiarSocio(valor: string): void {
    this.cambiar(this.idSocio, valor === 'todos' ? '' : valor);
  }

  protected cambiarLimite(valor: string): void {
    this.limit.set(Number(valor));
    this.page.set(1);
  }

  protected limpiarFiltros(): void {
    this.idSocio.set('');
    this.idMembresia.set('');
    this.fechaDesde.set('');
    this.fechaHasta.set('');
    this.page.set(1);
  }

  protected paginaAnterior(): void {
    this.page.update((p) => p - 1);
  }

  protected paginaSiguiente(): void {
    this.page.update((p) => p + 1);
  }

  constructor() {
    addIcons({ chevronBack, chevronForward, receipt, search });
  }
}
