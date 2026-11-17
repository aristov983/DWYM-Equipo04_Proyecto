import {
  Component,
  computed,
  inject,
  linkedSignal,
  resource,
  signal,
  WritableSignal,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import {
  AlertController,
  IonAccordion,
  IonAccordionGroup,
  IonButton,
  IonContent,
  IonIcon,
  IonInput,
  IonItem,
  IonLabel,
  IonList,
  IonProgressBar,
  IonSearchbar,
  IonSelect,
  IonSelectOption,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { add, chevronBack, chevronForward, people, personRemove, search } from 'ionicons/icons';
import { UsuarioService } from '../../../../services/usuario.service';
import { OrdenarUsuarioPor, OrdenUsuario, UsuarioListado } from '../../../../models/usuario';
import { ErrorCargaComponent } from '../../../../components/error-carga/error-carga';

type EstadoFiltro = 'todos' | 'activo' | 'inactivo';

const LISTADO_VACIO: UsuarioListado = { total: 0, page: 1, limit: 10, last_page: 1, usuarios: [] };

const OPCIONES_ORDEN: { valor: OrdenarUsuarioPor; texto: string }[] = [
  { valor: 'apellido', texto: 'Apellido' },
  { valor: 'nombre', texto: 'Nombre' },
  { valor: 'email', texto: 'Email' },
  { valor: 'fecha_alta', texto: 'Fecha de alta' },
  { valor: 'fecha_nacimiento', texto: 'Fecha de nacimiento' },
];

@Component({
  imports: [
    RouterLink,
    IonAccordion,
    IonAccordionGroup,
    IonButton,
    IonContent,
    IonIcon,
    IonInput,
    IonItem,
    IonLabel,
    IonList,
    IonProgressBar,
    IonSearchbar,
    IonSelect,
    IonSelectOption,
    ErrorCargaComponent
  ],
  selector: 'app-admin-socios',
  styleUrl: './admin-socios.page.css',
  templateUrl: './admin-socios.page.html',
})
export class AdminSociosPage {
  readonly #usuarioService = inject(UsuarioService);
  readonly #alertController = inject(AlertController);

  protected readonly opcionesOrden = OPCIONES_ORDEN;

  protected readonly error = signal<string | null>(null);

  //lo que el usuario puede cambiar (cada cambio vuelve a pedir los datos a la api)
  protected readonly page = signal(1);
  protected readonly limit = signal(10);
  protected readonly nombre = signal('');
  protected readonly apellido = signal('');
  protected readonly estado = signal<EstadoFiltro>('todos');
  protected readonly fechaAltaDesde = signal('');
  protected readonly fechaAltaHasta = signal('');
  protected readonly fechaNacimientoDesde = signal('');
  protected readonly fechaNacimientoHasta = signal('');
  protected readonly ordenarPor = signal<OrdenarUsuarioPor>('apellido');
  protected readonly orden = signal<OrdenUsuario>('asc');

  // Las fechas ISO (YYYY-MM-DD) se pueden comparar como texto.
  protected readonly rangosValidos = computed(
    () =>
      (!this.fechaAltaDesde() ||
        !this.fechaAltaHasta() ||
        this.fechaAltaDesde() <= this.fechaAltaHasta()) &&
      (!this.fechaNacimientoDesde() ||
        !this.fechaNacimientoHasta() ||
        this.fechaNacimientoDesde() <= this.fechaNacimientoHasta()),
  );

  //GET/usuarios?rol=socio&page=1&limit=10&nombre=...
  protected readonly sociosResource = resource({
    defaultValue: LISTADO_VACIO,
    // Si los rangos de fechas son inválidos devolvemos undefined: el resource queda en
    // reposo y no hace la petición (la api respondería 400).
    params: () =>
      this.rangosValidos()
        ? {
            page: this.page(),
            limit: this.limit(),
            nombre: this.nombre(),
            apellido: this.apellido(),
            estado: this.estado(),
            fechaAltaDesde: this.fechaAltaDesde(),
            fechaAltaHasta: this.fechaAltaHasta(),
            fechaNacimientoDesde: this.fechaNacimientoDesde(),
            fechaNacimientoHasta: this.fechaNacimientoHasta(),
            ordenarPor: this.ordenarPor(),
            orden: this.orden(),
          }
        : undefined,
    loader: ({ params }) =>
      this.#usuarioService.getUsuariosPaginados({
        rol: 'socio',
        page: params.page,
        limit: params.limit,
        nombre: params.nombre,
        apellido: params.apellido,
        estado: params.estado === 'todos' ? undefined : params.estado,
        fecha_alta_desde: params.fechaAltaDesde,
        fecha_alta_hasta: params.fechaAltaHasta,
        fecha_nacimiento_desde: params.fechaNacimientoDesde,
        fecha_nacimiento_hasta: params.fechaNacimientoHasta,
        ordenar_por: params.ordenarPor,
        orden: params.orden,
      }),
  });

  // Mientras llega una página nueva el resource no tiene valor: acá nos quedamos con el
  // último listado recibido para que la lista no parpadee ni se vacíe al cambiar de página.
  protected readonly listado = linkedSignal<UsuarioListado | undefined, UsuarioListado>({
    source: () => (this.sociosResource.hasValue() ? this.sociosResource.value() : undefined),
    computation: (nuevo, anterior) => nuevo ?? anterior?.value ?? LISTADO_VACIO,
  });

  protected readonly socios = computed(() => this.listado().usuarios);
  protected readonly total = computed(() => this.listado().total);
  protected readonly lastPage = computed(() => this.listado().last_page);

  // Las pages de Ionic no se destruyen al navegar: al volver de "Crear socio" o del detalle
  // este hook (y no ngOnInit) es el que corre, así el listado se actualiza.
  public ionViewWillEnter(): void {
    this.sociosResource.reload();
  }

  //los eventos de ionic (ionInput, ionChange) traen el valor en event.detail.value
  protected valorDe(evento: Event): string {
    const valor = (evento as CustomEvent).detail?.value;
    return valor == null ? '' : String(valor);
  }

  //cambia un filtro y vuelve a la página 1 (si no, podríamos quedar en una página que ya no existe)
  protected cambiar<T extends string>(filtro: WritableSignal<T>, valor: string): void {
    filtro.set(valor.trim() as T);
    this.page.set(1);
  }

  protected cambiarLimite(valor: string): void {
    this.limit.set(Number(valor));
    this.page.set(1);
  }

  protected limpiarFiltros(): void {
    this.nombre.set('');
    this.apellido.set('');
    this.estado.set('todos');
    this.fechaAltaDesde.set('');
    this.fechaAltaHasta.set('');
    this.fechaNacimientoDesde.set('');
    this.fechaNacimientoHasta.set('');
    this.ordenarPor.set('apellido');
    this.orden.set('asc');
    this.page.set(1);
  }

  protected paginaAnterior(): void {
    this.page.update((p) => p - 1);
  }

  protected paginaSiguiente(): void {
    this.page.update((p) => p + 1);
  }

  //baja logica
  protected async darDeBaja(evento: Event, id: number, nombre: string): Promise<void> {
    // El boton vive dentro de un ion-item con routerLink. RouterLink le pone href al
    // ion-item, asi que Ionic lo dibuja como un <a href> nativo: el click en este boton
    // seguiria ese link (navegacion del navegador) aunque cortemos la propagacion.
    // preventDefault frena el link y stopPropagation frena el handler de RouterLink.
    evento.preventDefault();
    evento.stopPropagation();

    const alerta = await this.#alertController.create({
      header: 'Dar de baja',
      message: `¿Dar de baja a ${nombre}? Se cancelará su membresía activa.`,
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        { text: 'Dar de baja', role: 'confirm' },
      ],
    });
    await alerta.present();

    const { role } = await alerta.onDidDismiss();
    if (role !== 'confirm') return;

    this.error.set(null);

    try {
      await this.#usuarioService.darDeBajaSocio(id);

      // Si era el único de la última página, retrocedemos una (eso ya dispara la recarga).
      if (this.socios().length === 1 && this.page() > 1) {
        this.page.update((p) => p - 1);
      } else {
        this.sociosResource.reload();
      }
    } catch (e) {
      this.error.set(this.#mensajeDeError(e));
    }
  }

  #mensajeDeError(e: unknown): string {
    if (e instanceof HttpErrorResponse) {
      if (e.status === 0) return 'No se pudo conectar con el servidor.';
      if (e.status === 404) return 'No se encontró el socio.';
      return e.error?.message ?? 'Ocurrió un error inesperado.';
    }
    return 'Ocurrió un error inesperado.';
  }

  constructor() {
    addIcons({ add, chevronBack, chevronForward, people, personRemove, search });
  }
}