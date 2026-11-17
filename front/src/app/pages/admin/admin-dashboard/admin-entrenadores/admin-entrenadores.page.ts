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

// Sin "fecha de nacimiento": los entrenadores no cargan ese dato.
const OPCIONES_ORDEN: { valor: OrdenarUsuarioPor; texto: string }[] = [
  { valor: 'apellido', texto: 'Apellido' },
  { valor: 'nombre', texto: 'Nombre' },
  { valor: 'email', texto: 'Email' },
  { valor: 'fecha_alta', texto: 'Fecha de alta' },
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
    ErrorCargaComponent,
  ],
  selector: 'app-admin-entrenadores',
  styleUrl: './admin-entrenadores.page.css',
  templateUrl: './admin-entrenadores.page.html',
})
export class AdminEntrenadoresPage {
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
  protected readonly ordenarPor = signal<OrdenarUsuarioPor>('apellido');
  protected readonly orden = signal<OrdenUsuario>('asc');

  // Las fechas ISO (YYYY-MM-DD) se pueden comparar como texto.
  protected readonly rangosValidos = computed(
    () =>
      !this.fechaAltaDesde() ||
      !this.fechaAltaHasta() ||
      this.fechaAltaDesde() <= this.fechaAltaHasta(),
  );

  //GET/usuarios?rol=entrenador&page=1&limit=10&nombre=...
  protected readonly entrenadoresResource = resource({
    defaultValue: LISTADO_VACIO,
    // Si el rango de fechas es invalido devolvemos undefined: el resource queda en
    // reposo y no hace la peticion (la api responderia 400).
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
            ordenarPor: this.ordenarPor(),
            orden: this.orden(),
          }
        : undefined,
    loader: ({ params }) =>
      this.#usuarioService.getUsuariosPaginados({
        rol: 'entrenador',
        page: params.page,
        limit: params.limit,
        nombre: params.nombre,
        apellido: params.apellido,
        estado: params.estado === 'todos' ? undefined : params.estado,
        fecha_alta_desde: params.fechaAltaDesde,
        fecha_alta_hasta: params.fechaAltaHasta,
        ordenar_por: params.ordenarPor,
        orden: params.orden,
      }),
  });

  // Mientras llega una pagina nueva el resource no tiene valor: aca nos quedamos con el
  // ultimo listado recibido para que la lista no parpadee ni se vacie al cambiar de pagina.
  protected readonly listado = linkedSignal<UsuarioListado | undefined, UsuarioListado>({
    source: () =>
      this.entrenadoresResource.hasValue() ? this.entrenadoresResource.value() : undefined,
    computation: (nuevo, anterior) => nuevo ?? anterior?.value ?? LISTADO_VACIO,
  });

  protected readonly entrenadores = computed(() => this.listado().usuarios);
  protected readonly total = computed(() => this.listado().total);
  protected readonly lastPage = computed(() => this.listado().last_page);

  // Las pages de Ionic no se destruyen al navegar: al volver de "Crear entrenador" o del
  // detalle este hook (y no ngOnInit) es el que corre, asi el listado se actualiza.
  public ionViewWillEnter(): void {
    this.entrenadoresResource.reload();
  }

  //los eventos de ionic (ionInput, ionChange) traen el valor en event.detail.value
  protected valorDe(evento: Event): string {
    const valor = (evento as CustomEvent).detail?.value;
    return valor == null ? '' : String(valor);
  }

  //cambia un filtro y vuelve a la pagina 1 (si no, podriamos quedar en una pagina que ya no existe)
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

  //baja logica: la api pone el entrenador en inactivo
  protected async darDeBaja(evento: Event, id: number, nombre: string): Promise<void> {
    // FIX: El boton vive dentro de un ion-item con routerLink. RouterLink le pone href al
    // ion-item, asi que Ionic lo dibuja como un <a href> nativo: el click en este boton
    // seguiria ese link (navegacion del navegador) aunque cortemos la propagacion.
    // preventDefault frena el link y stopPropagation frena el handler de RouterLink.
    // atte: Emma
    evento.preventDefault();
    evento.stopPropagation();

    const alerta = await this.#alertController.create({
      header: 'Dar de baja',
      message: `¿Dar de baja a ${nombre}? Sus socios quedan sin entrenador asignado.`,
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
      await this.#usuarioService.darDeBajaEntrenador(id);

      // Si era el unico de la ultima pagina, retrocedemos una (eso ya dispara la recarga).
      if (this.entrenadores().length === 1 && this.page() > 1) {
        this.page.update((p) => p - 1);
      } else {
        this.entrenadoresResource.reload();
      }
    } catch (e) {
      this.error.set(this.#mensajeDeError(e));
    }
  }

  #mensajeDeError(e: unknown): string {
    if (e instanceof HttpErrorResponse) {
      if (e.status === 0) return 'No se pudo conectar con el servidor.';
      if (e.status === 404) return 'No se encontró el entrenador.';
      return e.error?.message ?? 'Ocurrió un error inesperado.';
    }
    return 'Ocurrió un error inesperado.';
  }

  constructor() {
    addIcons({ add, chevronBack, chevronForward, people, personRemove, search });
  }
}
