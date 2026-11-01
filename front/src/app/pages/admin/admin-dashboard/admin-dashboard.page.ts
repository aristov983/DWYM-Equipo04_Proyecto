import { Component, inject, OnInit, resource } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  IonCard,
  IonCardHeader,
  IonCardTitle,
  IonCardSubtitle,
  IonCardContent,
  IonGrid,
  IonRow,
  IonCol,
  IonContent,
  IonButton,
  IonIcon,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { people, fitness, card, cash, newspaper, arrowForward } from 'ionicons/icons';
import { UsuarioService } from '../../../services/usuario.service';
import { NovedadService } from '../../../services/novedad.service';

@Component({
  imports: [
    RouterLink,
    IonCard,
    IonCardHeader,
    IonCardTitle,
    IonCardSubtitle,
    IonCardContent,
    IonGrid,
    IonRow,
    IonCol,
    IonContent,
    IonButton,
    IonIcon,
  ],
  selector: 'app-admin-dashboard',
  styleUrl: './admin-dashboard.page.css',
  templateUrl: './admin-dashboard.page.html',
})
export class AdminDashboardPage implements OnInit {
  constructor() {
    addIcons({ people, fitness, card, cash, newspaper, arrowForward });
  }

  ngOnInit(): void {}

  private usuarioService = inject(UsuarioService);
  private novedadService = inject(NovedadService);

  // Socios: total de usuarios con rol socio
  public sociosResource = resource({
    params: () => {
      return {};
    },
    loader: () => {
      return this.usuarioService.getUsuarios('socio');
    },
  });

  // Entrenadores: total de usuarios con rol entrenador
  public entrenadoresResource = resource({
    params: () => {
      return {};
    },
    loader: () => {
      return this.usuarioService.getUsuarios('entrenador');
    },
  });

  // Pagos: cantidad de socios morosos
  public morososResource = resource({
    params: () => {
      return {};
    },
    loader: () => {
      return this.usuarioService.getSociosPorEstado('moroso');
    },
  });

  // Novedades: todas (publicadas o no)
  public novedadesResource = resource({
    params: () => {
      return {};
    },
    loader: () => {
      return this.novedadService.getTodas();
    },
  });

  // Novedades: solo las publicadas
  public publicadasResource = resource({
    params: () => {
      return {};
    },
    loader: () => {
      return this.novedadService.getPublicadas();
    },
  });

  // EL AMIGO RECOMENDO ESTO, QUIERO PREGUNTAR EN CLASE O AVERIGUAR BIEN PORQUE AL USAR ION TABS ES NECESARIO SUPUESTAMENTE.
  //  public ionViewWillEnter(): void {
  //   this.sociosResource.reload();
  //   this.entrenadoresResource.reload();
  //   this.morososResource.reload();
  //   this.novedadesResource.reload();
  //   this.publicadasResource.reload();
  // }
}
