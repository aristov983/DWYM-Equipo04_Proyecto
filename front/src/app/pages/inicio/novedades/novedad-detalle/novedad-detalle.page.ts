import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IonContent } from '@ionic/angular';

@Component({
  imports: [RouterLink, IonContent],
  selector: 'app-novedad-detalle',
  styleUrl: './novedad-detalle.page.css',
  templateUrl: './novedad-detalle.page.html',
})
export class NovedadDetallePage {
  id = input<string>();
}
