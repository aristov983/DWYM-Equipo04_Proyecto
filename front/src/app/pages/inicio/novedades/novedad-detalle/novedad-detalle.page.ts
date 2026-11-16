import { Component, inject, input, resource } from '@angular/core';
import { DatePipe, Location } from '@angular/common';
import { RouterLink, Router } from '@angular/router';
import { IonButton, IonContent, IonIcon } from '@ionic/angular';
import { NovedadService } from '../../../../services/novedad.service';
import { addIcons } from 'ionicons';
import { chevronBack } from 'ionicons/icons';
import { ErrorCargaComponent } from '../../../../components/error-carga/error-carga';

@Component({
  imports: [RouterLink, DatePipe, IonContent, IonIcon, IonButton, ErrorCargaComponent],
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
  readonly #location = inject(Location);
  readonly #router = inject(Router);


  protected readonly novedadResource = resource({
    params: () => ({ id: this.id() }),
    loader: async ({ params }) => this.#novedadService.getPublicadaPorId(params.id),
  });

  public ionViewWillEnter(): void {
    this.novedadResource.reload();
  }

  constructor(){
    addIcons({ chevronBack })
  }
  //si navegaba en inicio ultimas novedades y dentro de novedad detalle tenia el boton volver quiero ir a inicio no /novedades
  protected volver():void {
    if (history.length > 1) {
      this.#location.back();
    } else {
      void this.#router.navigateByUrl('/novedades');
    }
  }
}