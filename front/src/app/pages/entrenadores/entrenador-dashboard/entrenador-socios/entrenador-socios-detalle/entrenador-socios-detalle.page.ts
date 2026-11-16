import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  resource,
  signal,
} from '@angular/core';
import { DatePipe, Location } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import {
  AlertController,
  IonButton,
  IonCard,
  IonCardContent,
  IonCardHeader,
  IonCardSubtitle,
  IonCardTitle,
  IonContent,
  IonIcon,
  IonInput,
  IonItem,
  IonLabel,
  IonList,
  IonNote,
  IonText,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import {
  barbell,
  chevronBack,
  fitness,
  mail,
  trendingDown,
  trendingUp,
  unlink,
} from 'ionicons/icons';
import { UsuarioService } from '../../../../../services/usuario.service';
import { RutinaService } from '../../../../../services/rutina.service';
import { MetricaService } from '../../../../../services/metrica.service';
import { ErrorCargaComponent } from '../../../../../components/error-carga/error-carga';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterLink,
    DatePipe,
    IonContent,
    IonList,
    IonItem,
    IonLabel,
    IonNote,
    IonButton,
    IonIcon,
    IonCard,
    IonCardHeader,
    IonCardTitle,
    IonCardSubtitle,
    IonCardContent,
    IonInput,
    IonText,
    ErrorCargaComponent
  ],
  selector: 'app-entrenador-socios-detalle',
  styleUrl: './entrenador-socios-detalle.page.css',
  templateUrl: './entrenador-socios-detalle.page.html',
})
export class EntrenadorSociosDetallePage {
  public readonly id = input.required<number, string>({
    transform: (valor) => Number(valor),
  });

  readonly #usuarioService = inject(UsuarioService);
  readonly #rutinaService = inject(RutinaService);
  readonly #metricaService = inject(MetricaService);
  readonly #alertController = inject(AlertController);
  readonly #location = inject(Location);
  readonly #router = inject(Router);

  protected readonly socio = resource({
    params: () => ({ id: this.id() }),
    loader: async ({ params }) => this.#usuarioService.getSocio(params.id),
  });

  //la rutina activa no viene en GET /usuarios/socios/:id, asi que la sacamos del mismo listado del panel y filtramos por id
  protected readonly asignados = resource({
    loader: async () => this.#usuarioService.getSociosDelEntrenador(true),
    defaultValue: [],
  });

  protected readonly rutinaActiva = computed(
    () => this.asignados.value().find((s) => s.id_usuario === this.id()) ?? null,
  );

  protected readonly metricas = resource({
    params: () => ({ id: this.id() }),
    loader: async ({ params }) => this.#metricaService.getMetricasDeSocio(params.id, 20),
    defaultValue: [],
  });

  //la ultima medicion que tenga peso, para el encabezado.
  protected readonly ultimoPeso = computed(
    () => this.metricas.value().find((m) => m.peso_kg !== null) ?? null,
  );

  //diferencia contra la medicion anterior con peso. Null si no hay dos.
  protected readonly variacion = computed(() => {
    const conPeso = this.metricas.value().filter((m) => m.peso_kg !== null);
    if (conPeso.length < 2) return null;

    //el listado viene de la mas reciente a la mas antigua.
    return Number((conPeso[0].peso_kg! - conPeso[1].peso_kg!).toFixed(1));
  });

  protected readonly nuevoPeso = signal<number | null>(null);
  protected readonly nuevaAltura = signal<number | null>(null);
  protected readonly nuevaObservacion = signal('');
  protected readonly guardando = signal(false);
  protected readonly errorMetrica = signal<string | null>(null);

  protected readonly puedeGuardar = computed(
    () =>
      !this.guardando() &&
      (this.nuevoPeso() !== null ||
        this.nuevaAltura() !== null ||
        this.nuevaObservacion().trim() !== ''),
  );

  public ionViewWillEnter(): void {
    this.socio.reload();
    this.asignados.reload();
    this.metricas.reload();
  }

  protected volver(): void {
    if (history.length > 1) {
      this.#location.back();
    } else {
      void this.#router.navigateByUrl('/entrenador/socios');
    }
  }

  protected async desvincular(idAsignacion: number | null): Promise<void> {
    if (idAsignacion === null) return;

    const alerta = await this.#alertController.create({
      header: 'Desvincular rutina',
      message: 'El socio dejará de ver esta rutina. ¿Continuar?',
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        { text: 'Desvincular', role: 'confirm' },
      ],
    });

    await alerta.present();
    const { role } = await alerta.onDidDismiss();
    if (role !== 'confirm') return;

    await this.#rutinaService.desvincularRutina(idAsignacion);
    this.asignados.reload();
  }

  protected async registrarMetrica(): Promise<void> {
    if (!this.puedeGuardar()) return;

    this.errorMetrica.set(null);
    this.guardando.set(true);

    try {
      await this.#metricaService.registrarDeSocio(this.id(), {
        peso_kg: this.nuevoPeso() ?? undefined,
        altura_cm: this.nuevaAltura() ?? undefined,
        observaciones: this.nuevaObservacion().trim() || undefined,
      });

      this.nuevoPeso.set(null);
      this.nuevaAltura.set(null);
      this.nuevaObservacion.set('');
      this.metricas.reload();
    } catch {
      this.errorMetrica.set('No pudimos guardar la medición.');
    } finally {
      this.guardando.set(false);
    }
  }

  constructor() {
    addIcons({ barbell, chevronBack, fitness, mail, trendingDown, trendingUp, unlink });
  }
}