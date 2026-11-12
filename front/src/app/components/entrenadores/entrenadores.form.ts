import { Component, computed, input, linkedSignal, output } from '@angular/core';
import {
  FormField,
  form,
  email as emailValidator,
  maxLength,
  minLength,
  required,
  submit,
} from '@angular/forms/signals';
import { EntrenadorDatos, EntrenadorFormValue } from '../../models/entrenador';
import { IonIcon, IonInput, IonNote, IonButton } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { fitness } from 'ionicons/icons';

const entrenadorVacio: EntrenadorFormValue = {
  nombre: '',
  apellido: '',
  email: '',
  telefono: '',
  password: '',
};

@Component({
  imports: [FormField, IonIcon, IonInput, IonNote, IonButton],
  selector: 'app-entrenadores-form',
  styleUrl: './entrenadores.form.css',
  templateUrl: './entrenadores.form.html',
})
export class EntrenadoresForm {
  public readonly entrenador = input<EntrenadorDatos>();

  public readonly entrenadorSubmit = output<EntrenadorFormValue>();

  protected readonly editando = computed(() => !!this.entrenador());

  readonly #entrenadorModel = linkedSignal<EntrenadorFormValue>(() => {
    const e = this.entrenador();
    if (!e) return { ...entrenadorVacio };

    return { ...e, password: '' };
  });

  public readonly entrenadorForm = form(this.#entrenadorModel, (s) => {
    required(s.nombre, { message: 'Ingresá el nombre.' });
    maxLength(s.nombre, 60, { message: 'El nombre no puede tener más de 60 caracteres.' });

    required(s.apellido, { message: 'Ingresá el apellido.' });
    maxLength(s.apellido, 60, { message: 'El apellido no puede tener más de 60 caracteres.' });

    required(s.email, { message: 'Ingresá el email.' });
    emailValidator(s.email, { message: 'Ingresá un email válido.' });
    maxLength(s.email, 120, { message: 'El email no puede tener más de 120 caracteres.' });

    maxLength(s.telefono, 30, { message: 'El teléfono no puede tener más de 30 caracteres.' });

    required(s.password, {
      message: 'Ingresá una contraseña.',
      when: () => !this.editando(),
    });
    minLength(s.password, 8, {
      message: 'La contraseña debe tener al menos 8 caracteres.',
      when: () => !this.editando(),
    });
  });

  public submitForm(evento: Event) {
    evento.preventDefault();
    submit(this.entrenadorForm, async (f) => {
      this.entrenadorSubmit.emit(f().value());
    });
  }

  constructor() {
    addIcons({ fitness });
  }
}
