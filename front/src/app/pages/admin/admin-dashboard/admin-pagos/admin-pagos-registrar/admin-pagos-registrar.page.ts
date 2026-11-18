import { Component, computed, inject, resource, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { Router, RouterLink } from '@angular/router';
import { FormField, form, min, required, submit, validate } from '@angular/forms/signals';
import {
  IonButton,
  IonContent,
  IonIcon,
  IonInput,
  IonNote,
  IonSelect,
  IonSelectOption,
  IonTextarea,
} from '@ionic/angular';
import { UsuarioService } from '../../../../../services/usuario.service';
import { FinanzaService } from '../../../../../services/finanza.service';
import { MetodoPago } from '../../../../../models/pago';
import { SocioEstado } from '../../../../../models/socio';
import { addIcons } from 'ionicons';
import { chevronBack, cash } from 'ionicons/icons';

type PagoFormValue = {
  id_membresia: string;
  monto_pagado: number | null;
  fecha_pago: string;
  metodo: MetodoPago;
  comentarios: string;
};

function hoy(): string {
  const d = new Date();
  const mes = `${d.getMonth() + 1}`.padStart(2, '0');
  const dia = `${d.getDate()}`.padStart(2, '0');

  return `${d.getFullYear()}-${mes}-${dia}`;
}

@Component({
  imports: [
    FormField,
    RouterLink,
    IonContent,
    IonButton,
    IonIcon,
    IonInput,
    IonNote,
    IonSelect,
    IonSelectOption,
    IonTextarea,
  ],
  selector: 'app-admin-pagos-registrar',
  styleUrl: './admin-pagos-registrar.page.css',
  templateUrl: './admin-pagos-registrar.page.html',
})
export class AdminPagosRegistrarPage {
  readonly #router = inject(Router);
  readonly #usuarioService = inject(UsuarioService);
  readonly #finanzaService = inject(FinanzaService);

  protected readonly error = signal<string | null>(null);

  protected readonly sociosResource = resource({
    defaultValue: [] as SocioEstado[],
    params: () => ({}),
    loader: async () => {
      const [alDia, morosos] = await Promise.all([
        this.#usuarioService.getSociosPorEstado('al_dia'),
        this.#usuarioService.getSociosPorEstado('moroso'),
      ]);
      return [...alDia, ...morosos]
        .filter((s) => s.id_membresia !== null)
        .sort((a, b) => a.apellido.localeCompare(b.apellido));
    },
  });

  protected readonly socios = computed(() => this.sociosResource.value());

  readonly #modelo = signal<PagoFormValue>({
    id_membresia: '',
    monto_pagado: null,
    fecha_pago: hoy(),
    metodo: 'efectivo',
    comentarios: '',
  });

  protected readonly seleccionado = computed(
    () => this.socios().find((s) => `${s.id_membresia}` === this.#modelo().id_membresia) ?? null,
  );

  // Lo maximo que se puede cobrar (no se admite saldo a favor). Si la membresia vencio
  // y no debe nada, la API la renueva al precio actual del plan, que aca no conocemos:
  // en ese caso no limitamos y valida la API.
  protected readonly saldoMaximo = computed(() => {
    const s = this.seleccionado();
    if (!s || s.saldo_pendiente === null) return null;
    const vencida = s.fecha_vencimiento !== null && s.fecha_vencimiento < hoy();
    if (vencida && s.saldo_pendiente <= 0) return null;
    return s.saldo_pendiente;
  });

  protected readonly pagoForm = form(this.#modelo, (p) => {
    required(p.id_membresia, { message: 'Elegí un socio.' });
    required(p.monto_pagado, { message: 'Ingresá el monto.' });
    min(p.monto_pagado, 0.01, { message: 'El monto debe ser mayor a 0.' });
    validate(p.monto_pagado, ({ value }) => {
      const maximo = this.saldoMaximo();
      const monto = value();
      if (maximo === null || monto === null) return null;
      if (maximo <= 0) {
        return { kind: 'yaPaga', message: 'Este socio no tiene saldo pendiente.' };
      }
      return monto > maximo
        ? {
            kind: 'excedeSaldo',
            message: `El monto no puede superar el saldo pendiente ($${maximo}).`,
          }
        : null;
    });
  });

  protected onSubmit(evento: Event) {
    evento.preventDefault();
    this.error.set(null);

    submit(this.pagoForm, async (f) => {
      const v = f().value();
      try {
        await this.#finanzaService.registrarPago({
          id_membresia: Number(v.id_membresia),
          monto_pagado: v.monto_pagado!,
          fecha_pago: v.fecha_pago || undefined,
          metodo: v.metodo,
          comentarios: v.comentarios || undefined,
        });
        await this.#router.navigate(['/admin/pagos']);
      } catch (e) {
        this.error.set(this.#mensajeDeError(e));
      }
    });
  }

  #mensajeDeError(e: unknown): string {
    if (e instanceof HttpErrorResponse) {
      if (e.status === 0) return 'No se pudo conectar con el servidor.';
      return e.error?.message ?? 'Ocurrió un error inesperado.';
    }
    return 'Ocurrió un error inesperado.';
  }

  public ionViewWillEnter(): void {
    this.sociosResource.reload();
  }

  constructor() {
    addIcons({ chevronBack, cash });
  }
}
