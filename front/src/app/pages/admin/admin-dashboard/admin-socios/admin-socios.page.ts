import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  imports: [RouterLink],
  selector: 'app-admin-socios',
  styleUrl: './admin-socios.page.css',
  templateUrl: './admin-socios.page.html',
})
export class AdminSociosPage {
  socios = [
    { id: 1, nombre: 'Socio 1' },
    { id: 2, nombre: 'Socio 2' },
    { id: 3, nombre: 'Socio 3' },
  ];
}
