import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IonContent } from '@ionic/angular';

@Component({
  imports: [RouterLink, IonContent],
  selector: 'app-admin-membresias',
  styleUrl: './admin-membresias.page.css',
  templateUrl: './admin-membresias.page.html',
})
export class AdminMembresiasPage {
  membresias = [
    { id: 1, nombre: 'Membresía 1' },
    { id: 2, nombre: 'Membresía 2' },
    { id: 3, nombre: 'Membresía 3' },
  ];
}
