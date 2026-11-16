import { inject, Service } from '@angular/core';
import { ToastController } from '@ionic/angular';

/** avisos de error o success */
@Service()
export class AvisoService {
  readonly #toastController = inject(ToastController);

  public async exito(mensaje: string): Promise<void> {
    await this.#mostrar(mensaje, 'success', 2500);
  }

  public async error(mensaje: string): Promise<void> {
    await this.#mostrar(mensaje, 'danger', 4000);
  }

  async #mostrar(mensaje: string, color: string, duracion: number): Promise<void> {
    const toast = await this.#toastController.create({
      message: mensaje,
      color,
      duration: duracion,
      position: 'bottom',
      buttons: [{ text: 'Cerrar', role: 'cancel' }],
    });

    await toast.present();
  }
}