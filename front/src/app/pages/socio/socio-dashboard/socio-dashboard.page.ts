import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IonContent } from '@ionic/angular';

@Component({
  imports: [RouterLink, IonContent],
  selector: 'app-socio-dashboard',
  styleUrl: './socio-dashboard.page.css',
  templateUrl: './socio-dashboard.page.html',
})
export class SocioDashboardPage {}
