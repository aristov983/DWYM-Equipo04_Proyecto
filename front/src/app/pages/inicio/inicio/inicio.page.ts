import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  resource,
  signal,
} from '@angular/core';
import {
  IonButton,
  IonCard,
  IonCardContent,
  IonCardHeader,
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
  ViewWillEnter,
} from '@ionic/angular';
import { NovedadesLista } from '../../../components/novedades/novedades.lista';
import { NovedadService } from '../../../services/novedad.service';
import { AuthService } from '../../../services/auth.service';
import { RouterLink } from '@angular/router';
import { FooterComponent } from '../../../components/footer/footer';
import { timeOutline } from 'ionicons/icons';
import { addIcons } from 'ionicons';
import { UbicacionComponent } from '../../../components/ubicacion/ubicacion';

//defino tipo horario aca nomas porq no van a cambiar mucho
type Horario = { dias: string; apertura: string; cierre: string };

@Component({
  imports: [
    IonContent,
    NovedadesLista,
    IonButton,
    RouterLink,
    FooterComponent,
    IonCard,
    IonCardContent,
    IonCardHeader,
    IonCardTitle,
    IonItem,
    IonLabel,
    IonList,
    IonIcon,
    IonNote,
    UbicacionComponent,
    IonGrid,
    IonRow, 
    IonCol
  ],
  selector: 'app-inicio',
  styleUrl: './inicio.page.css',
  templateUrl: './inicio.page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class InicioPage implements ViewWillEnter {
  readonly authService = inject(AuthService);
  readonly #novedadService = inject(NovedadService);

  readonly #refreshTrigger = signal(0);

  protected readonly novedadResource = resource({
    defaultValue: [],
    params: () => this.#refreshTrigger(),
    loader: async () => this.#novedadService.getPublicadas(),
  });

  //horarios
  protected readonly horarios: Horario[] = [
    { dias: 'Lunes a viernes', apertura: '6:00', cierre: '23:00' },
    { dias: 'Sábados', apertura: '8:00', cierre: '14:00' },
    { dias: 'Domingos', apertura: 'Cerrado', cierre: '' },
  ];

  // En la portada van solo las tres mas recientes: la api ya las devuelve
  // ordenadas por fecha descendente.
  protected readonly ultimas = computed(() => this.novedadResource.value().slice(0, 3));

  ionViewWillEnter(): void {
    this.#refreshTrigger.update((n) => n + 1);
  }

  constructor() {
    addIcons({ timeOutline });
  }
}
