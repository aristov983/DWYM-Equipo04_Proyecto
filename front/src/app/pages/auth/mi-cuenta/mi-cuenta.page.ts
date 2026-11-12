import { Component, inject, linkedSignal, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import {
  FormField,
  form,
  email as emailValidator,
  maxLength,
  required,
  submit,
} from '@angular/forms/signals';
import { AuthService } from '../../../services/auth.service';
import { UsuarioService } from '../../../services/usuario.service';
import { IonContent, IonButton, IonText, IonNote, IonInput, IonIcon } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { chevronBack, person, warning, camera } from 'ionicons/icons';
import { FotoPerfilComponent } from '../../../components/foto-perfil/foto-perfil';

@Component({
  imports: [FormField, IonContent, IonButton, IonText, IonNote, IonInput, IonIcon, RouterLink, FotoPerfilComponent],
  selector: 'app-mi-cuenta',
  styleUrl: './mi-cuenta.page.css',
  templateUrl: './mi-cuenta.page.html',
})
export class MiCuentaPage {
  protected readonly authService = inject(AuthService);
  readonly #usuarioService = inject(UsuarioService);
  readonly #router = inject(Router);

  protected readonly error = signal<string | null>(null);
  protected readonly guardado = signal(false);

  //se recalcula si cambia el usuario logueado
  readonly #datosModel = linkedSignal(() => {
    const u = this.authService.user();
    return {
      nombre: u?.nombre ?? '',
      apellido: u?.apellido ?? '',
      email: u?.email ?? '',
      telefono: u?.telefono ?? '',
    };
  });

  protected readonly datosForm = form(this.#datosModel, (s) => {
    required(s.nombre, { message: 'Ingresá tu nombre.' });
    maxLength(s.nombre, 60, { message: 'El nombre no puede tener más de 60 caracteres.' });

    required(s.apellido, { message: 'Ingresá tu apellido.' });
    maxLength(s.apellido, 60, { message: 'El apellido no puede tener más de 60 caracteres.' });

    required(s.email, { message: 'Ingresá tu email.' });
    emailValidator(s.email, { message: 'Ingresá un email válido.' });
    maxLength(s.email, 120, { message: 'El email no puede tener más de 120 caracteres.' });

    maxLength(s.telefono, 30, { message: 'El teléfono no puede tener más de 30 caracteres.' });
  });

  protected submitForm(evento: Event) {
    evento.preventDefault();
    this.error.set(null);
    this.guardado.set(false);

    submit(this.datosForm, async (f) => {
      try {
        const v = f().value();
        await this.#usuarioService.actualizarMisDatos({
          nombre: v.nombre,
          apellido: v.apellido,
          email: v.email,
          //si esta vacio  va como undefined: '' chocaria con el UNIQUE de telefono.
          telefono: v.telefono || undefined,
        });

        const actualizado = await this.authService.fetchUser();
        this.authService.setUser(actualizado);

        this.guardado.set(true);
      } catch (e) {
        this.error.set(this.#mensajeDeGuardado(e));
      }
    });
  }
  //ley 18331
  protected async borrarMiCuenta() {
    const confirmacion = prompt(
      'Esta acción borra tus datos personales y no se puede deshacer.\n' +
        'Escribí ELIMINAR para confirmar:',
    );
    if (confirmacion !== 'ELIMINAR') return;

    this.error.set(null);

    try {
      await this.#usuarioService.borrarMiCuenta();

      //la api borra las credenciales
      this.authService.logout();
      await this.#router.navigateByUrl('/inicio');
    } catch (e) {
      this.error.set(this.#mensajeDeBaja(e));
    }
  }

  //el 409 al guardar es una violacion de UNIQUE email o telefono repetido
  #mensajeDeGuardado(e: unknown): string {
    if (e instanceof HttpErrorResponse) {
      if (e.status === 0) return 'No se pudo conectar con el servidor.';
      // La api ya distingue si fue el email o el telefono.
      if (e.status === 409) return e.error?.message ?? 'Esos datos ya están en uso.';
      return e.error?.message ?? 'Ocurrió un error inesperado.';
    }
    return 'Ocurrió un error inesperado.';
  }

  //el 409 al darse de baja es el ultimo administrador activo
  #mensajeDeBaja(e: unknown): string {
    if (e instanceof HttpErrorResponse) {
      if (e.status === 0) return 'No se pudo conectar con el servidor.';
      if (e.status === 409) {
        return 'No podés eliminar tu cuenta: sos el único administrador activo.';
      }
      return e.error?.message ?? 'Ocurrió un error inesperado.';
    }
    return 'Ocurrió un error inesperado.';
  }

  protected async onFotoSubida(): Promise<void> {
    const usuario = await this.authService.fetchUser();
    this.authService.setUser(usuario);
  }

  constructor() {
    addIcons({ chevronBack, person, warning });
  }
}
