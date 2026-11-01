import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IonContent } from '@ionic/angular';

@Component({
  imports: [RouterLink, IonContent],
  selector: 'app-admin-novedades',
  styleUrl: './admin-novedades.page.css',
  templateUrl: './admin-novedades.page.html',
})
export class AdminNovedadesPage {
  novedades = [
    { id: 1, titulo: 'Novedad 1' },
    { id: 2, titulo: 'Novedad 2' },
    { id: 3, titulo: 'Novedad 3' },
  ];
}
