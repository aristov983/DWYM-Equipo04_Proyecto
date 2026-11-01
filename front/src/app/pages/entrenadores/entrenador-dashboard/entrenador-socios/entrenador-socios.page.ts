import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IonContent } from '@ionic/angular';

@Component({
  imports: [RouterLink, IonContent],
  selector: 'app-entrenador-socios',
  styleUrl: './entrenador-socios.page.css',
  templateUrl: './entrenador-socios.page.html',
})
export class EntrenadorSociosPage {
  socios = [
    { id: 1, nombre: 'Socio 1' },
    { id: 2, nombre: 'Socio 2' },
    { id: 3, nombre: 'Socio 3' },
  ];
}
