import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IonContent } from '@ionic/angular';

@Component({
  imports: [RouterLink, IonContent],
  selector: 'app-entrenador-rutinas',
  styleUrl: './entrenador-rutinas.page.css',
  templateUrl: './entrenador-rutinas.page.html',
})
export class EntrenadorRutinasPage {
  rutinas = [
    { id: 1, nombre: 'Rutina 1' },
    { id: 2, nombre: 'Rutina 2' },
    { id: 3, nombre: 'Rutina 3' },
  ];
}
