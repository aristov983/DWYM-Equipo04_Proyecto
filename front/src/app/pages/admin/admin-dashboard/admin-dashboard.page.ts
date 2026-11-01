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
import { people, arrowForward } from 'ionicons/icons';
import { UsuarioService } from '../../../services/usuario.service';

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
    addIcons({ people, arrowForward });
  }

  ngOnInit(): void {}

  private usuarioService = inject(UsuarioService);

  public sociosResource = resource({
    params: () => {
      return {};
    },
    loader: ({ params }) => {
      return this.usuarioService.getUsuarios('socio');
    },
  });

  public entrenadoresResource = resource({
    params: () => {
      return {};
    },
    loader: ({ params }) => {
      return this.usuarioService.getUsuarios('entrenador');
    },
  });
}
