import { Component } from '@angular/core';
import { NovedadesPage } from '../novedades/novedades.page';
import { IonContent } from '@ionic/angular';

@Component({
  imports: [NovedadesPage, IonContent],
  selector: 'app-inicio',
  styleUrl: './inicio.page.css',
  templateUrl: './inicio.page.html',
})
export class InicioPage {}
