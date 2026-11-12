import { Component, input, linkedSignal, OnInit, output, signal } from '@angular/core';
import { IonIcon, IonNote, IonToggle, IonInput, IonButton } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { pricetag } from 'ionicons/icons';
import { PlanCreate } from '../../models/plan';
import { form, FormField, min, required } from '@angular/forms/signals';

@Component({
  selector: 'app-membresia-form',
  templateUrl: './membresia-form.component.html',
  styleUrls: ['./membresia-form.component.scss'],
  imports: [IonIcon, IonNote, IonToggle, FormField, IonInput, IonButton],
})
export class MembresiaFormComponent implements OnInit {
  public readonly membresiaSubmit = output<PlanCreate>();
  public readonly membresia = input<PlanCreate | null>(null);

  public readonly textoBoton = input('Guardar membresía');

  MEMBRESIA_VACIA: PlanCreate = {
    nombre: '',
    descripcion: '',
    precio: 0,
    dias_duracion: 1,
    activo: false,
  };

  readonly #membresiaModel = linkedSignal<PlanCreate>(() => {
    const inicial = this.membresia();
    return inicial ? { ...inicial } : { ...this.MEMBRESIA_VACIA };
  });

  public readonly membresiaForm = form(this.#membresiaModel, (s) => {
    required(s.nombre, { message: 'El nombre es obligatorio.' });

    required(s.precio, { message: 'El precio es obligatorio. ' });

    min(s.precio, 0, { message: 'El precio debe ser un numero positivo o 0.' });

    required(s.dias_duracion, { message: 'La duración es obligatoria.' });

    min(s.dias_duracion, 1, {
      message: 'La membresía debe durar al menos un día.',
    });
  });

  constructor() {
    addIcons({ pricetag });
  }

  ngOnInit() {}

  public submitForm(event: Event): void {
    event.preventDefault();

    if (!this.membresiaForm().valid()) {
      this.membresiaForm().markAsTouched();
      return;
    }

    this.membresiaSubmit.emit(this.membresiaForm().value());
  }
}
