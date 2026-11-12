import {
  ChangeDetectionStrategy,
  Component,
  OnDestroy,
  inject,
  input,
  output,
  signal,
  viewChild,
  ElementRef,
} from '@angular/core';
import {
  IonButton,
  IonIcon,
  IonSpinner,
  IonText,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { camera, close, image, personCircle } from 'ionicons/icons';
import { UsuarioService } from '../../services/usuario.service';

//recortamos y achicamos antes de subir
const LADO_PX = 480;

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [IonButton, IonIcon, IonSpinner, IonText],
  selector: 'app-foto-perfil',
  styleUrl: './foto-perfil.css',
  templateUrl: './foto-perfil.html',
})
export class FotoPerfilComponent implements OnDestroy {
  public readonly fotoActual = input<string | null>(null);
  public readonly fotoSubida = output<string>();

  readonly #usuarioService = inject(UsuarioService);

  protected readonly video = viewChild<ElementRef<HTMLVideoElement>>('video');

  protected readonly camaraActiva = signal(false);
  protected readonly subiendo = signal(false);
  protected readonly error = signal<string | null>(null);

  #stream: MediaStream | null = null;

  protected async abrirCamara(): Promise<void> {
    this.error.set(null);

    try {
      this.#stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: { ideal: 1280 } },
        audio: false,
      });

      this.camaraActiva.set(true);

      queueMicrotask(() => {
        const elemento = this.video()?.nativeElement;
        if (elemento && this.#stream) {
          elemento.srcObject = this.#stream;
          void elemento.play();
        }
      });
    } catch (e) {
      this.camaraActiva.set(false);
      this.error.set(this.#mensajeDeCamara(e));
    }
  }

  protected cerrarCamara(): void {
    //sin esto la luz de la camara queda prendida aunque se oculte el video
    this.#stream?.getTracks().forEach((pista) => pista.stop());
    this.#stream = null;
    this.camaraActiva.set(false);
  }

  protected async capturar(): Promise<void> {
    const elemento = this.video()?.nativeElement;
    if (!elemento) return;

    //recorte porque la camara da 16:9
    const lado = Math.min(elemento.videoWidth, elemento.videoHeight);
    const x = (elemento.videoWidth - lado) / 2;
    const y = (elemento.videoHeight - lado) / 2;

    const lienzo = document.createElement('canvas');
    lienzo.width = LADO_PX;
    lienzo.height = LADO_PX;

    const contexto = lienzo.getContext('2d');
    if (!contexto) return;

    contexto.drawImage(elemento, x, y, lado, lado, 0, 0, LADO_PX, LADO_PX);

    const blob = await new Promise<Blob | null>((resolver) =>
      lienzo.toBlob(resolver, 'image/webp', 0.85),
    );

    this.cerrarCamara();

    if (blob) await this.#subir(blob);
  }

  protected async elegirArchivo(evento: Event): Promise<void> {
    const input = evento.target as HTMLInputElement;
    const archivo = input.files?.[0];

    input.value = '';

    if (archivo) await this.#subir(archivo);
  }

  async #subir(archivo: Blob): Promise<void> {
    this.error.set(null);
    this.subiendo.set(true);

    try {
      const { foto_url } = await this.#usuarioService.subirMiFoto(archivo);
      this.fotoSubida.emit(foto_url);
    } catch {
      this.error.set('No pudimos subir la foto. Probá con otra imagen.');
    } finally {
      this.subiendo.set(false);
    }
  }

  #mensajeDeCamara(e: unknown): string {
    if (e instanceof DOMException) {
      if (e.name === 'NotAllowedError') {
        return 'Diste permiso denegado a la cámara. Habilitala desde el navegador.';
      }
      if (e.name === 'NotFoundError') {
        return 'No encontramos ninguna cámara en este dispositivo.';
      }
    }
    return 'No pudimos acceder a la cámara.';
  }

  public ngOnDestroy(): void {
    this.cerrarCamara();
  }

  constructor() {
    addIcons({ camera, close, image, personCircle });
  }
}