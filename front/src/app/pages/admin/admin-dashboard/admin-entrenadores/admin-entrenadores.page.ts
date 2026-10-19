import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  imports: [RouterLink],
  selector: 'app-admin-entrenadores',
  styleUrl: './admin-entrenadores.page.css',
  templateUrl: './admin-entrenadores.page.html',
})
export class AdminEntrenadoresPage {
  entrenadores = [
    { id: 1, nombre: 'Entrenador 1' },
    { id: 2, nombre: 'Entrenador 2' },
    { id: 3, nombre: 'Entrenador 3' },
  ];
}
