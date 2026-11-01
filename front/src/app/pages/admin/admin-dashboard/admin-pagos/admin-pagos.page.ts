import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IonContent } from '@ionic/angular';

@Component({
  imports: [RouterLink, IonContent],
  selector: 'app-admin-pagos',
  styleUrl: './admin-pagos.page.css',
  templateUrl: './admin-pagos.page.html',
})
export class AdminPagosPage {}
