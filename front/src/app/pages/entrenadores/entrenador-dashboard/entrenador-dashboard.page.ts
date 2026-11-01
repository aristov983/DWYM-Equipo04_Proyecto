import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IonContent } from '@ionic/angular';

@Component({
  imports: [RouterLink, IonContent],
  selector: 'app-entrenador-dashboard',
  styleUrl: './entrenador-dashboard.page.css',
  templateUrl: './entrenador-dashboard.page.html',
})
export class EntrenadorDashboardPage {}
