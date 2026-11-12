import { Component, computed, inject } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import {
  IonButton,
  IonContent,
  IonIcon,
  IonItem,
  IonLabel,
  IonList,
  IonNote,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { calendar, call, chevronBack, fitness, mail, flag, resize, trendingUp, person } from 'ionicons/icons';
import { AuthService } from '../../../../services/auth.service';

@Component({
  imports: [
    DatePipe,
    RouterLink,
    IonButton,
    IonContent,
    IonIcon,
    IonItem,
    IonLabel,
    IonList,
    IonNote,
  ],
  selector: 'app-socio-perfil',
  styleUrl: './socio-perfil.page.css',
  templateUrl: './socio-perfil.page.html',
})
export class SocioPerfilPage {
  protected readonly authService = inject(AuthService);

  //las iniciales para el avatar, sin depender de una imagen
  protected readonly iniciales = computed(() => {
    const u = this.authService.user();
    if (!u) return '';
    return `${u.nombre[0] ?? ''}${u.apellido[0] ?? ''}`.toUpperCase();
  });

  protected readonly edad = computed(() => {
    const fecha = this.authService.user()?.fecha_nacimiento;
    if (!fecha) return null;

    const nacimiento = new Date(`${fecha}T00:00:00`);
    const hoy = new Date();

    let anios = hoy.getFullYear() - nacimiento.getFullYear();
    //si todavia no cumplio años este año, le resto uno
    const yaCumplio =
      hoy.getMonth() > nacimiento.getMonth() ||
      (hoy.getMonth() === nacimiento.getMonth() && hoy.getDate() >= nacimiento.getDate());
    if (!yaCumplio) anios--;

    return anios;
  });

  protected async onFotoSubida(): Promise<void> {
    const usuario = await this.authService.fetchUser(); //releemos el usuario para que aparezca la foto nueva
    this.authService.setUser(usuario);
  }

  constructor() {
    addIcons({ calendar, call, chevronBack, fitness, flag, mail, person, resize, trendingUp });
  }
}
