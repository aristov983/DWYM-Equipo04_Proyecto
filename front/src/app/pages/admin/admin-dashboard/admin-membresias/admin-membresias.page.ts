import { Component, inject, resource } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IonButton, IonCard, IonCardContent, IonCardHeader, IonCardSubtitle, IonCardTitle, IonChip, IonCol, IonContent, IonGrid, IonIcon, IonLabel, IonRow, IonSkeletonText } from '@ionic/angular';
import { FinanzaService } from '../../../../services/finanza.service';
import { addIcons } from 'ionicons';
import { add, arrowForward, create, personAdd, pricetag } from 'ionicons/icons';
import { CurrencyPipe } from '@angular/common';


@Component({
  imports: [RouterLink, IonContent, IonButton, IonIcon, IonGrid, IonRow, IonCol, IonCard, IonCardContent, IonSkeletonText, IonCardHeader, IonCardTitle, IonCardSubtitle, IonChip, IonLabel, CurrencyPipe],
  selector: 'app-admin-membresias',
  styleUrl: './admin-membresias.page.css',
  templateUrl: './admin-membresias.page.html',
})
export class AdminMembresiasPage {
  readonly #finanzaService = inject(FinanzaService);

  //sin filtro: el admin ve tambien los planes dados de baja
  protected readonly planes = resource({
    loader: () => this.#finanzaService.getPlanes(),
    defaultValue: [],
  });

  constructor() {
    addIcons({ add, arrowForward, create, personAdd, pricetag });
  }

  public ionViewWillEnter(): void {
    this.planes.reload();
  }
}
