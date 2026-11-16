import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  linkedSignal,
  resource,
  signal,
} from '@angular/core';
import { Location } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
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
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { chevronBack, personCircle, barbell } from 'ionicons/icons';
import { RutinaService } from '../../../../../services/rutina.service';
import { UsuarioService } from '../../../../../services/usuario.service';
import { ErrorCargaComponent } from '../../../../../components/error-carga/error-carga';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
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
  selector: 'app-entrenador-rutinas-asignar',
  styleUrl: './entrenador-rutinas-asignar.page.css',
  templateUrl: './entrenador-rutinas-asignar.page.html',
})
export class EntrenadorRutinasAsignarPage {
  readonly #rutinaService = inject(RutinaService);
  readonly #usuarioService = inject(UsuarioService);
  readonly #alertController = inject(AlertController);
  readonly #location = inject(Location);
  readonly #router = inject(Router);
  readonly #route = inject(ActivatedRoute);

  protected readonly rutinas = resource({
    loader: async () => this.#rutinaService.getMisPlantillas(),
    defaultValue: [],
  });

  protected readonly socios = resource({
    loader: async () => this.#usuarioService.getSociosDelEntrenador(false),
    defaultValue: [],
  });

  protected readonly rutinaElegida = linkedSignal<number | null>(() => {
    const desdeUrl = this.#route.snapshot.queryParamMap.get('rutina');
    return desdeUrl ? Number(desdeUrl) : null;
  });

  protected readonly busqueda = signal('');
  protected readonly guardando = signal(false);

  protected readonly sociosFiltrados = computed(() => {
    const texto = this.busqueda().trim().toLowerCase();
    const lista = this.socios.value();

    if (!texto) return lista;

    return lista.filter((s) =>
      `${s.nombre} ${s.apellido} ${s.email}`.toLowerCase().includes(texto),
    );
  });

  public ionViewWillEnter(): void {
    this.rutinas.reload();
    this.socios.reload();
  }

  protected async asignar(idSocio: number, nombre: string): Promise<void> {
    const idRutina = this.rutinaElegida();
    if (!idRutina || this.guardando()) return;

    const alerta = await this.#alertController.create({
      header: 'Asignar rutina',
      message: `¿Asignar esta rutina a ${nombre}? Si ya tenía una rutina activa, se reemplaza.`,
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        { text: 'Asignar', role: 'confirm' },
      ],
    });

    await alerta.present();
    const { role } = await alerta.onDidDismiss();
    if (role !== 'confirm') return;

    this.guardando.set(true);

    try {
      await this.#rutinaService.asignarRutina(idRutina, idSocio);
      this.socios.reload();
    } finally {
      this.guardando.set(false);
    }
  }

  protected volver(): void {
    if (history.length > 1) {
      this.#location.back();
    } else {
      void this.#router.navigateByUrl('/entrenador/rutinas');
    }
  }

  constructor() {
    addIcons({ barbell, chevronBack, personCircle });
  }
}
