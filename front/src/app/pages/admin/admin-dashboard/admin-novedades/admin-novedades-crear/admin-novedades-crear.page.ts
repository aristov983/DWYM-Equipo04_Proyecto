import { Component, inject, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { Router } from '@angular/router';
import { IonContent } from '@ionic/angular';
import { NovedadesForm } from '../../../../../components/novedades/novedades.form';
import { NovedadFormValue } from '../../../../../models/novedad';
import { NovedadService } from '../../../../../services/novedad.service';

@Component({
  imports: [IonContent, NovedadesForm],
  selector: 'app-admin-novedades-crear',
  styleUrl: './admin-novedades-crear.page.css',
  templateUrl: './admin-novedades-crear.page.html',
})
export class AdminNovedadesCrearPage {
  readonly #novedadService = inject(NovedadService);
  readonly #router = inject(Router);

  protected readonly error = signal<string | null>(null);

  protected async crear(valor: NovedadFormValue) {
    this.error.set(null);

    try {
      await this.#novedadService.crear({
        titulo: valor.titulo,
        contenido: valor.contenido,
        //la api acepta null, no cadena vacia
        imagen_url: valor.imagen_url || null,
        publicada: valor.publicada,
      });

      await this.#router.navigateByUrl('/admin/novedades');
    } catch (e) {
      this.error.set(
        e instanceof HttpErrorResponse && e.status === 0
          ? 'No se pudo conectar con el servidor.'
          : 'No pudimos crear la novedad.',
      );
    }
  }
}