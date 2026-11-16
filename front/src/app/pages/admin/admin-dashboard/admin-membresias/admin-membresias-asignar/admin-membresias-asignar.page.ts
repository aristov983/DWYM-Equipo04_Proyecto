import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  linkedSignal,
  resource,
  signal,
} from '@angular/core';
import { CurrencyPipe, DatePipe, Location } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Router } from '@angular/router';
import { form, FormField, required } from '@angular/forms/signals';
import {
  AlertController,
  IonButton,
  IonContent,
  IonIcon,
  IonItem,
  IonLabel,
  IonList,
  IonSearchbar,
  IonSelect,
  IonSelectOption,
  ToastController,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { chevronBack, personCircle, pricetag } from 'ionicons/icons';
import { FinanzaService } from '../../../../../services/finanza.service';
import { UsuarioService } from '../../../../../services/usuario.service';
import { UsuarioFiltros } from '../../../../../models/usuario';
import { ErrorCargaComponent } from '../../../../../components/error-carga/error-carga';

type SocioAsignable = {
  id_socio: number;
  nombre: string;
  apellido: string;
  email: string;
  plan: string | null;
  fecha_vencimiento: string | null;
};

type AsignarModel = {
  id_plan: number | null;
  busqueda: string;
};

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CurrencyPipe,
    DatePipe,
    FormField,
    IonContent,
    IonList,
    IonItem,
    IonLabel,
    IonButton,
    IonIcon,
    IonSearchbar,
    IonSelect,
    IonSelectOption,
    ErrorCargaComponent
  ],
  selector: 'app-admin-membresias-asignar',
  styleUrl: './admin-membresias-asignar.page.css',
  templateUrl: './admin-membresias-asignar.page.html',
})
export class AdminMembresiasAsignarPage {
  // Viene de ?id_plan=... (botón "Asignar" del listado) gracias a withComponentInputBinding().
  // Si falta o no es un número válido queda en null y el admin elige el plan a mano.
  public readonly idPlanUrl = input<number | null, string | undefined>(null, {
    alias: 'id_plan',
    transform: (valor) => {
      const id = Number(valor);
      return Number.isInteger(id) && id > 0 ? id : null;
    },
  });

  readonly #finanzaService = inject(FinanzaService);
  readonly #usuarioService = inject(UsuarioService);
  readonly #alertController = inject(AlertController);
  readonly #toastController = inject(ToastController);
  readonly #location = inject(Location);
  readonly #router = inject(Router);

  // Solo planes vigentes: la api rechaza asociar uno dado de baja.
  protected readonly planes = resource({
    loader: async () => this.#finanzaService.getPlanes(true),
    defaultValue: [],
  });

  // La lista base sale de /usuarios (incluye socios recién creados, sin membresía).
  // El plan actual se agrega desde /usuarios/socios, que solo trae socios con membresía.
  protected readonly socios = resource({
    loader: async (): Promise<SocioAsignable[]> => {
      const [usuarios, alDia, morosos] = await Promise.all([
        this.#getSociosActivos(),
        this.#usuarioService.getSociosPorEstado('al_dia'),
        this.#usuarioService.getSociosPorEstado('moroso'),
      ]);

      const estados = new Map([...alDia, ...morosos].map((e) => [e.id_socio, e]));

      return usuarios
        .map((u) => {
          const estado = estados.get(u.id_usuario);
          return {
            id_socio: u.id_usuario,
            nombre: u.nombre,
            apellido: u.apellido,
            email: u.email,
            plan: estado?.plan ?? null,
            fecha_vencimiento: estado?.fecha_vencimiento ?? null,
          };
        })
        .sort(
          (a, b) =>
            a.apellido.localeCompare(b.apellido, 'es') || a.nombre.localeCompare(b.nombre, 'es'),
        );
    },
    defaultValue: [],
  });

  // linkedSignal: arranca con el plan de la URL y sigue siendo escribible por el form.
  readonly #asignarModel = linkedSignal<AsignarModel>(() => ({
    id_plan: this.idPlanUrl(),
    busqueda: '',
  }));

  protected readonly asignarForm = form(this.#asignarModel, (s) => {
    required(s.id_plan, { message: 'Elegí un plan.' });
  });

  protected readonly guardando = signal(false);
  protected readonly error = signal<string | null>(null);

  // El plan elegido, solo si está entre los vigentes (un id viejo en la URL no cuenta).
  protected readonly planElegido = computed(() => {
    const id = this.asignarForm.id_plan().value();
    return this.planes.value().find((p) => p.id_plan === id) ?? null;
  });

  protected readonly planDeUrlNoDisponible = computed(
    () =>
      this.idPlanUrl() !== null &&
      !this.planes.isLoading() &&
      !this.planes.error() &&
      !this.planes.value().some((p) => p.id_plan === this.idPlanUrl()),
  );

  protected readonly sociosFiltrados = computed(() => {
    const texto = this.asignarForm.busqueda().value().trim().toLowerCase();
    const lista = this.socios.value();

    if (!texto) return lista;

    return lista.filter((s) =>
      `${s.nombre} ${s.apellido} ${s.email}`.toLowerCase().includes(texto),
    );
  });

  constructor() {
    addIcons({ chevronBack, personCircle, pricetag });
  }

  public ionViewWillEnter(): void {
    this.planes.reload();
    this.socios.reload();
  }

  protected async asignar(
    idSocio: number,
    nombre: string,
    planActual: string | null,
  ): Promise<void> {
    const plan = this.planElegido();
    if (!plan || this.guardando()) return;

    const aviso = planActual
      ? `${nombre} ya tiene el plan "${planActual}". ¿Asignarle igualmente "${plan.nombre}"?`
      : `¿Asignar el plan "${plan.nombre}" a ${nombre}?`;

    const alerta = await this.#alertController.create({
      header: 'Asignar membresía',
      message: aviso,
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        { text: 'Asignar', role: 'confirm' },
      ],
    });

    await alerta.present();
    const { role } = await alerta.onDidDismiss();
    if (role !== 'confirm') return;

    this.guardando.set(true);
    this.error.set(null);

    try {
      await this.#finanzaService.asignarPlan(idSocio, plan.id_plan);
      this.socios.reload();

      const toast = await this.#toastController.create({
        message: `Plan "${plan.nombre}" asignado a ${nombre}.`,
        duration: 2500,
        color: 'success',
        position: 'bottom',
      });
      await toast.present();
    } catch (e) {
      this.error.set(this.#mensajeDeError(e));
    } finally {
      this.guardando.set(false);
    }
  }

  // La api limita a 100 por página: se piden todas las páginas necesarias.
  async #getSociosActivos() {
    const filtros: UsuarioFiltros = { rol: 'socio', estado: 'activo', limit: 100 };
    const primera = await this.#usuarioService.getUsuariosPaginados({ ...filtros, page: 1 });

    if (primera.last_page <= 1) return primera.usuarios;

    const resto = await Promise.all(
      Array.from({ length: primera.last_page - 1 }, (_, i) =>
        this.#usuarioService.getUsuariosPaginados({ ...filtros, page: i + 2 }),
      ),
    );

    return [primera, ...resto].flatMap((pagina) => pagina.usuarios);
  }

  #mensajeDeError(e: unknown): string {
    if (e instanceof HttpErrorResponse) {
      if (e.status === 0) return 'No se pudo conectar con el servidor.';
      if (e.status === 404) return 'El plan ya no existe o está dado de baja.';
      return e.error?.message ?? 'Ocurrió un error inesperado.';
    }
    return 'Ocurrió un error inesperado.';
  }

  protected volver(): void {
    if (history.length > 1) {
      this.#location.back();
    } else {
      void this.#router.navigateByUrl('/admin/membresias');
    }
  }
}
