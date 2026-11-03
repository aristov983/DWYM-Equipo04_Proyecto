import { Component, inject, input, resource } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { IonContent } from '@ionic/angular';
import { NovedadService } from '../../../../services/novedad.service';

@Component({
  imports: [RouterLink, DatePipe, IonContent],
  selector: 'app-novedad-detalle',
  styleUrl: './novedad-detalle.page.css',
  templateUrl: './novedad-detalle.page.html',
})
export class NovedadDetallePage {
  // Viene de la ruta /novedades/:id
  public readonly id = input.required<number, string>({
    transform: (valor) => Number(valor),
  });

  readonly #novedadService = inject(NovedadService);

  protected readonly novedadResource = resource({
    params: () => ({ id: this.id() }),
    loader: async ({ params }) => this.#novedadService.getPublicadaPorId(params.id),
  });

  public ionViewWillEnter(): void {
    this.novedadResource.reload();
  }
}