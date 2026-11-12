import { Component, computed, input, linkedSignal, output } from '@angular/core';
import {
  FormField,
  form,
  email as emailValidator,
  max,
  maxLength,
  min,
  minLength,
  required,
  submit,
  validate,
  readonly,
} from '@angular/forms/signals';
import { Socio, SocioFormValue } from '../../models/socio';
import { validarFechaNacimiento } from '../../validators/fecha-nacimiento';
import { IonIcon, IonInput, IonNote, IonSelect, IonSelectOption, IonTextarea, IonButton } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { fitness, person } from 'ionicons/icons';

//formulario inicial cuando no hay socio
const socioVacio: SocioFormValue = {
  nombre: '',
  apellido: '',
  email: '',
  telefono: '',
  password: '',
  estado: 'activo',
  fecha_nacimiento: '',
  altura_cm: null,
  objetivo: '',
  observaciones: '',
};

@Component({
  imports: [FormField, IonIcon, IonInput, IonNote, IonSelect, IonSelectOption, IonTextarea, IonButton],
  selector: 'app-socios-form',
  styleUrl: './socios.form.css',
  templateUrl: './socios.form.html',
})
export class SociosForm {
  public readonly socio = input<Socio>();

  public readonly socioSubmit = output<SocioFormValue>();

  protected readonly editando = computed(() => !!this.socio());

  readonly #socioModel = linkedSignal<SocioFormValue>(() => {
    const s = this.socio();
    if (!s) return { ...socioVacio };

    return {
      nombre: s.nombre,
      apellido: s.apellido,
      email: s.email,
      telefono: s.telefono,
      password: '',
      estado: s.estado,
      fecha_nacimiento: s.fecha_nacimiento,
      altura_cm: s.altura_cm,
      objetivo: s.objetivo,
      observaciones: s.observaciones,
    };
  });

  public readonly socioForm = form(this.#socioModel, (s) => {
    //cuando editamos el socio se ve la info deportiva pero no se pude editar porque en el schema no se acepta asiq hacemos esto por ahora
    readonly(s.fecha_nacimiento, { when: () => this.editando() });
    readonly(s.altura_cm, { when: () => this.editando() });
    readonly(s.objetivo, { when: () => this.editando() });
    readonly(s.observaciones, { when: () => this.editando() });

    //nombre
    required(s.nombre, { message: 'Ingresá el nombre.' });
    maxLength(s.nombre, 60, { message: 'El nombre no puede tener más de 60 caracteres.' });

    //apellido
    required(s.apellido, { message: 'Ingresá el apellido.' });
    maxLength(s.apellido, 60, { message: 'El apellido no puede tener más de 60 caracteres.' });

    //email
    required(s.email, { message: 'Ingresá el email.' });
    emailValidator(s.email, { message: 'Ingresá un email válido.' }); //ta bueno este chequea que este bien asi no lo tenemos que hacer nosotros
    maxLength(s.email, 120, { message: 'El email no puede tener más de 120 caracteres.' });

    //telefono (en la api esta opcional)
    maxLength(s.telefono, 30, { message: 'El teléfono no puede tener más de 30 caracteres.' });

    //password para ek crear socio
    required(s.password, {
      message: 'Ingresá una contraseña.',
      when: () => !this.editando(),
    });
    minLength(s.password, 8, {
      message: 'La contraseña debe tener al menos 8 caracteres.',
      when: () => !this.editando(),
    });

    //fecha_nacimiento con validacion en /app/validators igual a api
    validate(s.fecha_nacimiento, ({ value }) => validarFechaNacimiento(value()));

    //altura es opcional pero si se pone la validamos
    min(s.altura_cm, 60, { message: 'La altura debe ser de al menos 60 cm.' });
    max(s.altura_cm, 260, { message: 'La altura no puede superar los 260 cm.' });

    //objetivo
    maxLength(s.objetivo, 120, { message: 'El objetivo no puede tener más de 120 caracteres.' });
  });

  public submitForm(evento: Event) {
    evento.preventDefault();
    submit(this.socioForm, async (f) => {
      this.socioSubmit.emit(f().value());
    });
  }

  constructor() {
    addIcons({ fitness, person });
  }
}
