import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  linkedSignal,
  resource,
  signal,
} from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { Location } from '@angular/common';
import { Router } from '@angular/router';
import {
  FormField,
  applyEach,
  form,
  maxLength,
  min,
  required,
  submit,
  validate,
} from '@angular/forms/signals';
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
  IonNote,
  IonSegment,
  IonSegmentButton,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { add, alertCircle, barbell, chevronBack, clipboard, list, trash } from 'ionicons/icons';
import { RutinaService } from '../../../../../services/rutina.service';
import {
  Ejercicio,
  RutinaCreate,
  RutinaDetalle,
  RutinaDetalleCreate,
} from '../../../../../models/rutina';
import { NOMBRES_DIA } from '../../../../../models/dias';

type Borrador = {
  clave: number;
  id_ejercicio: string;
  nombre: string;
  dia_semana: number;
  series: number | null;
  repeticiones: string;
  descanso_segundos: number | null;
  observaciones: string;
};

type RutinaModelo = {
  nombre: string;
  descripcion: string;
  detalles: Borrador[];
};

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    FormField,
    IonContent,
    IonButton,
    IonIcon,
    IonInput,
    IonTextarea,
    IonSearchbar,
    IonList,
    IonItem,
    IonLabel,
    IonNote,
    IonSegment,
    IonSegmentButton,
  ],
  selector: 'app-entrenador-rutinas-nueva',
  styleUrl: './entrenador-rutinas-nueva.page.css',
  templateUrl: './entrenador-rutinas-nueva.page.html',
})
export class EntrenadorRutinasNuevaPage {
  // Viene de rutinas/:id/editar (withComponentInputBinding). En rutinas/nueva no existe.
  public readonly id = input<number | undefined, string | undefined>(undefined, {
    transform: (valor) => (valor ? Number(valor) : undefined),
  });

  readonly #rutinaService = inject(RutinaService);
  readonly #location = inject(Location);
  readonly #router = inject(Router);
  #siguienteClave = 1;

  protected readonly nombresDia = NOMBRES_DIA;

  protected readonly editando = computed(() => this.id() !== undefined);

  // Estado de UI que no forma parte de lo que se guarda
  protected readonly diaElegido = signal(1);
  protected readonly busqueda = signal('');
  protected readonly error = signal<string | null>(null);

  // Solo carga cuando estamos editando (params undefined = resource inactivo)
  protected readonly plantilla = resource({
    params: () => {
      const id = this.id();
      return id === undefined ? undefined : { id };
    },
    loader: ({ params }) => this.#rutinaService.getPlantillaPorId(params.id),
  });

  // Modelo del formulario: vacío al crear, precargado con la plantilla al editar
  readonly #modelo = linkedSignal<RutinaModelo>(() =>
    this.plantilla.hasValue() ? this.#aModelo(this.plantilla.value()) : this.#vacio(),
  );

  protected readonly rutinaForm = form(
    this.#modelo,
    (s) => {
      required(s.nombre, { message: 'Ingresá un nombre para la rutina.' });
      maxLength(s.nombre, 100, { message: 'El nombre no puede superar los 100 caracteres.' });
      validate(s.nombre, ({ value }) =>
        value() && !value().trim()
          ? { kind: 'vacio', message: 'Ingresá un nombre para la rutina.' }
          : null,
      );

      validate(s.detalles, ({ value }) =>
        value().length === 0
          ? { kind: 'sinEjercicios', message: 'Agregá al menos un ejercicio.' }
          : null,
      );

      applyEach(s.detalles, (d) => {
        required(d.series, { message: 'Las series deben ser un número entero mayor a 0.' });
        min(d.series, 1, { message: 'Las series deben ser un número entero mayor a 0.' });
        validate(d.series, ({ value }) => {
          const v = value();
          return v !== null && !Number.isInteger(v)
            ? { kind: 'entero', message: 'Las series deben ser un número entero mayor a 0.' }
            : null;
        });

        required(d.repeticiones, { message: 'Completá las repeticiones (hasta 20 caracteres).' });
        maxLength(d.repeticiones, 20, {
          message: 'Completá las repeticiones (hasta 20 caracteres).',
        });
        validate(d.repeticiones, ({ value }) =>
          value() && !value().trim()
            ? { kind: 'vacio', message: 'Completá las repeticiones (hasta 20 caracteres).' }
            : null,
        );

        min(d.descanso_segundos, 0, { message: 'El descanso no puede ser negativo.' });
      });
    },
    {
      submission: {
        action: async (f) => {
          this.error.set(null);
          const datos = this.#aBody(f().value());
          const id = this.id();

          try {
            if (id === undefined) {
              await this.#rutinaService.crearRutina(datos);
              await this.#router.navigateByUrl('/entrenador/rutinas');
            } else {
              await this.#rutinaService.actualizarRutina(id, datos);
              await this.#router.navigateByUrl(`/entrenador/rutinas/${id}`, { replaceUrl: true });
            }
          } catch (e) {
            this.error.set(
              e instanceof HttpErrorResponse
                ? e.status === 0
                  ? 'No se pudo conectar con el servidor.'
                  : (e.error?.message ?? 'No se pudo guardar la rutina.')
                : 'No se pudo guardar la rutina.',
            );
          }
          return undefined;
        },
      },
    },
  );

  protected readonly resultados = resource({
    params: () => ({ q: this.busqueda().trim() }),
    loader: async ({ params }) =>
      params.q.length < 2
        ? ([] as Ejercicio[])
        : this.#rutinaService.buscarEjercicios({ q: params.q, limit: 10 }),
    defaultValue: [] as Ejercicio[],
  });

  // Ejercicios agrupados por día; "indice" es la posición en el array del form
  protected readonly porDia = computed(() => {
    const detalles = this.rutinaForm.detalles().value();
    return NOMBRES_DIA.map((nombre, i) => ({
      dia: i + 1,
      nombre,
      items: detalles
        .map((b, indice) => ({ clave: b.clave, nombre: b.nombre, dia: b.dia_semana, indice }))
        .filter((b) => b.dia === i + 1),
    })).filter((d) => d.items.length > 0);
  });

  protected readonly cantidadPorDia = computed(() => {
    const detalles = this.rutinaForm.detalles().value();
    return NOMBRES_DIA.map((_, i) => detalles.filter((b) => b.dia_semana === i + 1).length);
  });

  // Lista de pendientes sin repetir, sacada de los errores del form
  protected readonly problemas = computed(() => [
    ...new Set(
      this.rutinaForm()
        .errorSummary()
        .map((e) => e.message ?? 'Hay un campo inválido.'),
    ),
  ]);

  protected agregar(e: Ejercicio): void {
    this.#modelo.update((m) => ({
      ...m,
      detalles: [
        ...m.detalles,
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
      ],
    }));
  }

  protected quitar(clave: number): void {
    this.#modelo.update((m) => ({
      ...m,
      detalles: m.detalles.filter((b) => b.clave !== clave),
    }));
  }

  protected guardar(): void {
    void submit(this.rutinaForm);
  }

  protected volver(): void {
    if (history.length > 1) {
      this.#location.back();
    } else {
      void this.#router.navigateByUrl('/entrenador/rutinas');
    }
  }

  #vacio(): RutinaModelo {
    return { nombre: '', descripcion: '', detalles: [] };
  }

  #aModelo(r: RutinaDetalle): RutinaModelo {
    return {
      nombre: r.nombre,
      descripcion: r.descripcion ?? '',
      // La API ya los devuelve ordenados por día y orden
      detalles: r.ejercicios.map((e) => ({
        clave: this.#siguienteClave++,
        id_ejercicio: e.id_ejercicio,
        nombre: e.ejercicio,
        dia_semana: e.dia_semana,
        series: e.series,
        repeticiones: e.repeticiones,
        descanso_segundos: e.descanso_segundos,
        observaciones: e.observaciones ?? '',
      })),
    };
  }

  #aBody(m: RutinaModelo): RutinaCreate {
    const contador = new Map<number, number>();
    const detalles: RutinaDetalleCreate[] = m.detalles.map((b) => {
      const orden = (contador.get(b.dia_semana) ?? 0) + 1;
      contador.set(b.dia_semana, orden);
      return {
        id_ejercicio: b.id_ejercicio,
        dia_semana: b.dia_semana,
        orden,
        series: b.series ?? 1,
        repeticiones: b.repeticiones.trim(),
        ...(b.descanso_segundos !== null ? { descanso_segundos: b.descanso_segundos } : {}),
        ...(b.observaciones.trim() ? { observaciones: b.observaciones.trim() } : {}),
      };
    });

    return {
      nombre: m.nombre.trim(),
      ...(m.descripcion.trim() ? { descripcion: m.descripcion.trim() } : {}),
      detalles,
    };
  }

  constructor() {
    addIcons({ add, barbell, chevronBack, clipboard, list, trash, alertCircle });
  }
}
