import { Component, computed, input, linkedSignal, output } from '@angular/core';
import { FormField, form, maxLength, required, submit } from '@angular/forms/signals';
import { IonButton, IonInput, IonNote, IonTextarea, IonToggle } from '@ionic/angular';
import { Novedad, NovedadFormValue } from '../../models/novedad';

//formulario inicial cuando no hay novedad
const novedadVacia: NovedadFormValue = {
  titulo: '',
  contenido: '',
  imagen_url: '',
  publicada: true,
};

@Component({
  imports: [FormField, IonButton, IonInput, IonNote, IonTextarea, IonToggle],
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
}