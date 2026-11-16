import { CurrencyPipe } from '@angular/common';
import { Component, inject, resource } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IonButton, IonChip, IonContent, IonIcon, IonLabel, IonSkeletonText } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { add, chevronBack, create, personAdd, pricetag } from 'ionicons/icons';
import { FinanzaService } from '../../../../services/finanza.service';
import { ErrorCargaComponent } from '../../../../components/error-carga/error-carga';

@Component({
  imports: [
    RouterLink,
    CurrencyPipe,
    IonButton,
    IonChip,
    IonContent,
    IonIcon,
    IonLabel,
    IonSkeletonText,
    ErrorCargaComponent
  ],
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
    addIcons({ add, chevronBack, create, personAdd, pricetag });
  }

  public ionViewWillEnter(): void {
    this.planes.reload();
  }
}
