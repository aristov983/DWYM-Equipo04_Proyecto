import { Component, computed, inject, input, resource, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { Router, RouterLink } from '@angular/router';
import { IonButton, IonContent, IonIcon, IonSpinner } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { chevronBack } from 'ionicons/icons';
import { NovedadesForm } from '../../../../../components/novedades/novedades.form';
import { NovedadFormValue } from '../../../../../models/novedad';
import { NovedadService } from '../../../../../services/novedad.service';
import { ErrorCargaComponent } from '../../../../../components/error-carga/error-carga';

@Component({
  imports: [RouterLink, IonContent, IonButton, IonIcon, IonSpinner, NovedadesForm, ErrorCargaComponent],
  selector: 'app-admin-novedades-editar',
  styleUrl: './admin-novedades-editar.page.css',
  templateUrl: './admin-novedades-editar.page.html',
})
export class AdminNovedadesEditarPage {
  //viene de la ruta novedades/:id/editar gracias a withComponentInputBinding()
  public readonly id = input.required<number, string>({ transform: (v) => Number(v) });

  readonly #novedadService = inject(NovedadService);
  readonly #router = inject(Router);

  protected readonly error = signal<string | null>(null);

  //getTodas porque un borrador no sale por getPublicadaPorId
  protected readonly novedades = resource({
    loader: () => this.#novedadService.getTodas(),
    defaultValue: [],
  });

  protected readonly novedad = computed(() =>
    this.novedades.value().find((n) => n.id_novedad === this.id()),
  );

  protected async guardar(valor: NovedadFormValue) {
    this.error.set(null);

    try {
      await this.#novedadService.actualizar(this.id(), {
        titulo: valor.titulo,
        contenido: valor.contenido,
        imagen_url: valor.imagen_url || null,
        publicada: valor.publicada,
      });

      await this.#router.navigateByUrl('/admin/novedades');
    } catch (e) {
      this.error.set(
        e instanceof HttpErrorResponse && e.status === 0
          ? 'No se pudo conectar con el servidor.'
          : 'No pudimos guardar los cambios.',
      );
    }
  }

  public ionViewWillEnter(): void {
    this.novedades.reload();
  }

  constructor() {
    addIcons({ chevronBack });
  }
}
