import { Component, inject, signal } from '@angular/core';
import { IonContent, IonButton, IonIcon } from '@ionic/angular';
import { MembresiaCrearFormComponent } from '../../../../../components/membresia-crear-form/membresia-crear-form.component';
import { FinanzaService } from '../../../../../services/finanza.service';
import { Router, RouterLink } from '@angular/router';
import { PlanCreate } from '../../../../../models/plan';
import { addIcons } from 'ionicons';
import { chevronBack } from 'ionicons/icons';

@Component({
  imports: [IonContent, IonButton, IonIcon, MembresiaCrearFormComponent, RouterLink],
  selector: 'app-admin-membresias-crear',
  styleUrl: './admin-membresias-crear.page.css',
  templateUrl: './admin-membresias-crear.page.html',
})
export class AdminMembresiasCrearPage {
  protected readonly error = signal<string | null>(null);

  readonly #router = inject(Router);
  readonly #finanzasService = inject(FinanzaService);

  protected async onGuardarMembresia(nuevoPlan: PlanCreate) {
    this.error.set(null);

    try {
      await this.#finanzasService.crearPlan(nuevoPlan);
      await this.#router.navigate(['/admin/membresias']);
    } catch {
      
    }
  }

  constructor() {
    addIcons({ chevronBack });
  }
}
