import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  imports: [RouterLink],
  selector: 'app-novedad-detalle',
  styleUrl: './novedad-detalle.page.css',
  templateUrl: './novedad-detalle.page.html',
})
export class NovedadDetallePage {
  id = input<string>();
}
