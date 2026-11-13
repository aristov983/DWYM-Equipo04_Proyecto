import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  resource,
  signal,
} from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { Location } from '@angular/common';
import { Router } from '@angular/router';
import {
  IonButton,
  IonContent,
  IonIcon,
  IonInput,
  IonSearchbar,
  IonTextarea,
  IonList,
  IonItem,
  IonLabel,
  IonSegment,
  IonSegmentButton,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { add, alertCircle, barbell, chevronBack, clipboard, list, trash } from 'ionicons/icons';
import { RutinaService } from '../../../../../services/rutina.service';
import { Ejercicio, RutinaDetalleCreate } from '../../../../../models/rutina';
import { NOMBRES_DIA } from '../../../../../models/dias';

type Borrador = {
  clave: number;
  id_ejercicio: string;
  nombre: string;
  dia_semana: number;
  series: number;
  repeticiones: string;
  descanso_segundos: number | null;
  observaciones: string;
};

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    IonContent,
    IonButton,
    IonIcon,
    IonInput,
    IonTextarea,
    IonSearchbar,
    IonList,
    IonItem,
    IonLabel,
    IonSegment,
    IonSegmentButton
  ],
  selector: 'app-entrenador-rutinas-nueva',
  styleUrl: './entrenador-rutinas-nueva.page.css',
  templateUrl: './entrenador-rutinas-nueva.page.html',
})
export class EntrenadorRutinasNuevaPage {
  readonly #rutinaService = inject(RutinaService);
  readonly #location = inject(Location);
  readonly #router = inject(Router);
  #siguienteClave = 1;

  protected readonly nombresDia = NOMBRES_DIA;

  protected readonly nombre = signal('');
  protected readonly descripcion = signal('');
  protected readonly diaElegido = signal(1);
  protected readonly borradores = signal<Borrador[]>([]);
  protected readonly busqueda = signal('');
  protected readonly guardando = signal(false);
  protected readonly error = signal<string | null>(null);

  protected readonly resultados = resource({
    params: () => ({ q: this.busqueda().trim() }),
    loader: async ({ params }) =>
      params.q.length < 2
        ? ([] as Ejercicio[])
        : this.#rutinaService.buscarEjercicios({ q: params.q, limit: 10 }),
    defaultValue: [] as Ejercicio[],
  });

  // Ejercicios agrupados por día
  protected readonly porDia = computed(() =>
    NOMBRES_DIA.map((nombre, i) => ({
      dia: i + 1,
      nombre,
      items: this.borradores().filter((b) => b.dia_semana === i + 1),
    })).filter((d) => d.items.length > 0),
  );

  protected readonly problemas = computed(() => {
    const lista = this.borradores();
    const p: string[] = [];
    if (!this.nombre().trim()) p.push('Ingresá un nombre para la rutina.');
    if (this.nombre().trim().length > 100) p.push('El nombre no puede superar los 100 caracteres.');
    if (lista.length === 0) p.push('Agregá al menos un ejercicio.');
    if (lista.some((b) => !Number.isInteger(b.series) || b.series < 1)) {
      p.push('Las series deben ser un número entero mayor a 0.');
    }
    if (lista.some((b) => !b.repeticiones.trim() || b.repeticiones.length > 20)) {
      p.push('Completá las repeticiones (hasta 20 caracteres).');
    }
    if (lista.some((b) => b.descanso_segundos !== null && b.descanso_segundos < 0)) {
      p.push('El descanso no puede ser negativo.');
    }
    return p;
  });

  protected texto(valor: string | number | null | undefined): string {
    return String(valor ?? '');
  }

  protected numero(valor: string | number | null | undefined): number | null {
    return valor === null || valor === undefined || valor === '' ? null : Number(valor);
  }

  protected agregar(e: Ejercicio): void {
    this.borradores.update((lista) => [
      ...lista,
      {
        clave: this.#siguienteClave++,
        id_ejercicio: e.id_ejercicio,
        nombre: e.nombre,
        dia_semana: this.diaElegido(),
        series: 3,
        repeticiones: '10',
        descanso_segundos: null,
        observaciones: '',
      },
    ]);
  }

  protected quitar(clave: number): void {
    this.borradores.update((lista) => lista.filter((b) => b.clave !== clave));
  }

  protected cambiar(clave: number, cambios: Partial<Borrador>): void {
    this.borradores.update((lista) =>
      lista.map((b) => (b.clave === clave ? { ...b, ...cambios } : b)),
    );
  }

  protected async guardar(): Promise<void> {
    if (this.problemas().length > 0 || this.guardando()) return;

    this.error.set(null);
    this.guardando.set(true);

    const contador = new Map<number, number>();
    const detalles: RutinaDetalleCreate[] = this.borradores().map((b) => {
      const orden = (contador.get(b.dia_semana) ?? 0) + 1;
      contador.set(b.dia_semana, orden);
      return {
        id_ejercicio: b.id_ejercicio,
        dia_semana: b.dia_semana,
        orden,
        series: b.series,
        repeticiones: b.repeticiones.trim(),
        ...(b.descanso_segundos !== null ? { descanso_segundos: b.descanso_segundos } : {}),
        ...(b.observaciones.trim() ? { observaciones: b.observaciones.trim() } : {}),
      };
    });

    try {
      await this.#rutinaService.crearRutina({
        nombre: this.nombre().trim(),
        ...(this.descripcion().trim() ? { descripcion: this.descripcion().trim() } : {}),
        detalles,
      });
      await this.#router.navigateByUrl('/entrenador/rutinas');
    } catch (e) {
      this.error.set(
        e instanceof HttpErrorResponse
          ? e.status === 0
            ? 'No se pudo conectar con el servidor.'
            : (e.error?.message ?? 'No se pudo guardar la rutina.')
          : 'No se pudo guardar la rutina.',
      );
    } finally {
      this.guardando.set(false);
    }
  }

  protected volver(): void {
    if (history.length > 1) {
      this.#location.back();
    } else {
      void this.#router.navigateByUrl('/entrenador/rutinas');
    }
  }

  protected readonly cantidadPorDia = computed(() =>
    NOMBRES_DIA.map((_, i) => this.borradores().filter((b) => b.dia_semana === i + 1).length),
  );

  constructor() {
    addIcons({ add, barbell, chevronBack, clipboard, list, trash, alertCircle });
  }
}
