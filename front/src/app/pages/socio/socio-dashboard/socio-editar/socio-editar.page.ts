import { Component, effect, inject, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { Router, RouterLink } from '@angular/router';
import {
  FormField,
  form,
  email,
  max,
  maxLength,
  min,
  required,
  submit,
  validate,
} from '@angular/forms/signals';
import {
  IonButton,
  IonCard,
  IonCardContent,
  IonCardHeader,
  IonCardSubtitle,
  IonCardTitle,
  IonContent,
  IonIcon,
  IonInput,
  IonNote,
  IonText,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { chevronBack, fitness, person, mail, chevronForward } from 'ionicons/icons';
import { AuthService } from '../../../../services/auth.service';
import { UsuarioService } from '../../../../services/usuario.service';
import { FotoPerfilComponent } from '../../../../components/foto-perfil/foto-perfil';

type PerfilFormValue = {
  nombre: string;
  apellido: string;
  email: string;
  telefono: string;
  fecha_nacimiento: string;
  altura_cm: number | null;
  objetivo: string;
};

const EDAD_MINIMA = 6;
const EDAD_MAXIMA = 120;

function edadValida(fecha: string): boolean {
  if (!fecha) return true;

  const nacimiento = new Date(`${fecha}T00:00:00`);
  if (Number.isNaN(nacimiento.getTime())) return false;

  const hoy = new Date();
  let anios = hoy.getFullYear() - nacimiento.getFullYear();
  const yaCumplio =
    hoy.getMonth() > nacimiento.getMonth() ||
    (hoy.getMonth() === nacimiento.getMonth() && hoy.getDate() >= nacimiento.getDate());
  if (!yaCumplio) anios--;

  return anios >= EDAD_MINIMA && anios <= EDAD_MAXIMA;
}

@Component({
  imports: [
    FormField,
    RouterLink,
    IonContent,
    IonButton,
    IonIcon,
    IonCard,
    IonCardHeader,
    IonCardTitle,
    IonCardSubtitle,
    IonCardContent,
    IonInput,
    IonText,
    IonNote,
    FotoPerfilComponent,
  ],
  selector: 'app-socio-editar',
  styleUrl: './socio-editar.page.css',
  templateUrl: './socio-editar.page.html',
})
export class SocioEditarPage {
  readonly #router = inject(Router);
  readonly authService = inject(AuthService);
  readonly #usuarioService = inject(UsuarioService);

  protected readonly error = signal<string | null>(null);

  readonly #modelo = signal<PerfilFormValue>({
    nombre: '',
    apellido: '',
    email: '',
    telefono: '',
    fecha_nacimiento: '',
    altura_cm: null,
    objetivo: '',
  });

  readonly #precargar = effect(() => {
    const u = this.authService.user();
    if (!u) return;

    this.#modelo.set({
      nombre: u.nombre,
      apellido: u.apellido,
      email: u.email,
      telefono: u.telefono ?? '',
      fecha_nacimiento: u.fecha_nacimiento ?? '',
      altura_cm: u.altura_cm,
      objetivo: u.objetivo ?? '',
    });
  });

  protected readonly perfilForm = form(this.#modelo, (p) => {
    required(p.nombre, { message: 'Ingresá tu nombre.' });
    maxLength(p.nombre, 60, { message: 'Máximo 60 caracteres.' });

    required(p.apellido, { message: 'Ingresá tu apellido.' });
    maxLength(p.apellido, 60, { message: 'Máximo 60 caracteres.' });

    required(p.email, { message: 'Ingresá tu email.' });
    email(p.email, { message: 'Ingresá un email válido.' });

    maxLength(p.telefono, 30, { message: 'Máximo 30 caracteres.' });

    validate(p.fecha_nacimiento, ({ value }) =>
      edadValida(value()) ? null : { kind: 'edad', message: 'Tenés que tener entre 6 y 120 años.' },
    );

    min(p.altura_cm, 60, { message: 'La altura mínima es 60 cm.' });
    max(p.altura_cm, 260, { message: 'La altura máxima es 260 cm.' });

    maxLength(p.objetivo, 120, { message: 'Máximo 120 caracteres.' });
  });

  protected onSubmit(evento: Event): void {
    evento.preventDefault();
    this.error.set(null);

    submit(this.perfilForm, async (f) => {
      const v = f().value();

      try {
        await this.#usuarioService.actualizarMisDatos({
          nombre: v.nombre.trim(),
          apellido: v.apellido.trim(),
          email: v.email.trim(),
          telefono: v.telefono.trim() || undefined,
          fecha_nacimiento: v.fecha_nacimiento || undefined,
          altura_cm: v.altura_cm ?? undefined,
          objetivo: v.objetivo.trim() || undefined,
        });

        //refrescamos para que se actualicem los datos
        const usuario = await this.authService.fetchUser();
        this.authService.setUser(usuario);

        await this.#router.navigate(['/socio/perfil']);
      } catch (e) {
        this.error.set(this.#mensajeDeError(e));
      }
    });
  }

  #mensajeDeError(e: unknown): string {
    if (e instanceof HttpErrorResponse) {
      if (e.status === 0) return 'No se pudo conectar con el servidor.';
      if (e.status === 409) return 'Ese email o teléfono ya está en uso.';
      return e.error?.message ?? 'Ocurrió un error inesperado.';
    }
    return 'Ocurrió un error inesperado.';
  }

  protected async onFotoSubida(): Promise<void> {
    const usuario = await this.authService.fetchUser();
    this.authService.setUser(usuario);
  }

  constructor() {
    addIcons({ chevronBack, fitness, person, mail, chevronForward });
  }
}
