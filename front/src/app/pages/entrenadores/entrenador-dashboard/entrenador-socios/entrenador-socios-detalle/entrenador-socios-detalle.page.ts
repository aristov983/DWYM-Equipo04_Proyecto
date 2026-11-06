import {
  ChangeDetectionStrategy, Component, computed, inject, input, resource,
} from '@angular/core';
import { DatePipe, Location } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import {
  IonButton, IonContent, IonIcon, IonItem, IonLabel, IonList, IonNote,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { barbell, chevronBack } from 'ionicons/icons';
import { UsuarioService } from '../../../../../services/usuario.service';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterLink, DatePipe,
    IonContent, IonList, IonItem, IonLabel, IonNote, IonButton, IonIcon,
  ],
  selector: 'app-entrenador-socios-detalle',
  styleUrl: './entrenador-socios-detalle.page.css',
  templateUrl: './entrenador-socios-detalle.page.html',
})
export class EntrenadorSociosDetallePage {
  public readonly id = input.required<number, string>({
    transform: (valor) => Number(valor),
  });

  readonly #usuarioService = inject(UsuarioService);
  readonly #location = inject(Location);
  readonly #router = inject(Router);

  protected readonly socio = resource({
    params: () => ({ id: this.id() }),
    loader: async ({ params }) => this.#usuarioService.getSocio(params.id),
  });

  //la rutina activa no viene en GET /usuarios/socios/:id, asi que la sacamos del mismo listado del panel y filtramos por id
  protected readonly asignados = resource({
    loader: async () => this.#usuarioService.getSociosDelEntrenador(true),
    defaultValue: [],
  });

  protected readonly rutinaActiva = computed(() =>
    this.asignados.value().find((s) => s.id_usuario === this.id()) ?? null,
  );

  public ionViewWillEnter(): void {
    this.socio.reload();
    this.asignados.reload();
  }

  protected volver(): void {
    if (history.length > 1) {
      this.#location.back();
    } else {
      void this.#router.navigateByUrl('/entrenador/socios');
    }
  }

  constructor() {
    addIcons({ barbell, chevronBack });
  }
}