import { Component, computed, input, linkedSignal, output, signal, inject } from '@angular/core';
import { FormField, form, maxLength, required, submit } from '@angular/forms/signals';
import {
  IonButton,
  IonIcon,
  IonInput,
  IonNote,
  IonSpinner,
  IonTextarea,
  IonToggle,
} from '@ionic/angular';
import { Novedad, NovedadFormValue } from '../../models/novedad';
import { addIcons } from 'ionicons';
import { image } from 'ionicons/icons';
import { NovedadService } from '../../services/novedad.service';

//formulario inicial cuando no hay novedad
const novedadVacia: NovedadFormValue = {
  titulo: '',
  contenido: '',
  imagen_url: '',
  publicada: true,
};

@Component({
  imports: [FormField, IonButton, IonInput, IonNote, IonTextarea, IonToggle, IonSpinner, IonIcon],
  selector: 'app-novedades-form',
  styleUrl: './novedades.form.css',
  templateUrl: './novedades.form.html',
})
export class NovedadesForm {
  public readonly novedad = input<Novedad>();

  public readonly novedadSubmit = output<NovedadFormValue>();

  protected readonly editando = computed(() => !!this.novedad());

  readonly #novedadModel = linkedSignal<NovedadFormValue>(() => {
    const n = this.novedad();
    if (!n) return novedadVacia;

    return {
      titulo: n.titulo,
      contenido: n.contenido,
      //la api guarda null, el input necesita string
      imagen_url: n.imagen_url ?? '',
      publicada: n.publicada,
    };
  });

  public readonly novedadForm = form(this.#novedadModel, (s) => {
    required(s.titulo, { message: 'Ingresá un título.' });
    maxLength(s.titulo, 150, { message: 'El título no puede tener más de 150 caracteres.' });

    required(s.contenido, { message: 'Escribí el contenido de la novedad.' });

    maxLength(s.imagen_url, 255, { message: 'La URL no puede tener más de 255 caracteres.' });
  });

  public submitForm(evento: Event) {
    evento.preventDefault();
    submit(this.novedadForm, async (f) => {
      this.novedadSubmit.emit(f().value());
    });
  }

  readonly #novedadService = inject(NovedadService);

  protected readonly subiendo = signal(false);
  protected readonly errorImagen = signal<string | null>(null);

  protected async subirImagen(evento: Event): Promise<void> {
    const input = evento.target as HTMLInputElement;
    const archivo = input.files?.[0];
    input.value = '';

    if (!archivo) return;

    this.errorImagen.set(null);
    this.subiendo.set(true);

    try {
      const { imagen_url } = await this.#novedadService.subirImagen(archivo);
      this.#novedadModel.update((v) => ({ ...v, imagen_url }));
    } catch {
      this.errorImagen.set('No pudimos subir la imagen. Probá con otra.');
    } finally {
      this.subiendo.set(false);
    }
  }

  constructor() {
    addIcons({ image });
  }
}
