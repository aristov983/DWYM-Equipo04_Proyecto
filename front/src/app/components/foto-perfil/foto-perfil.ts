import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  OnDestroy,
  effect,
  inject,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { IonButton, IonIcon, IonSpinner, IonText } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { camera, close, image, personCircle } from 'ionicons/icons';
import { UsuarioService } from '../../services/usuario.service';

// Lado del cuadrado final. Recortamos y achicamos antes de subir: una foto
// de celular son varios MB y el bucket rechaza todo lo que pase de 2.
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

  // Signal y no campo comun: el effect de abajo tiene que reaccionar
  // cuando cambia.
  readonly #stream = signal<MediaStream | null>(null);

  constructor() {
    addIcons({ camera, close, image, personCircle });

    // El <video> recien existe cuando el @if lo renderiza, y eso pasa
    // despues de que camaraActiva cambie. Un effect sobre el viewChild se
    // vuelve a ejecutar en cuanto el elemento aparece, que es el momento
    // en que se le puede enganchar el stream.
    effect(() => {
      const elemento = this.video()?.nativeElement;
      const stream = this.#stream();

      if (!elemento || !stream) return;

      elemento.srcObject = stream;
      void elemento.play();
    });
  }

  protected async abrirCamara(): Promise<void> {
    this.error.set(null);

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: { ideal: 1280 } },
        audio: false,
      });

      this.#stream.set(stream);
      this.camaraActiva.set(true);
    } catch (e) {
      this.camaraActiva.set(false);
      this.error.set(this.#mensajeDeCamara(e));
    }
  }

  protected cerrarCamara(): void {
    // Sin esto la luz de la camara queda prendida aunque se oculte el video.
    this.#stream()?.getTracks().forEach((pista) => pista.stop());
    this.#stream.set(null);
    this.camaraActiva.set(false);
  }

  protected async capturar(): Promise<void> {
    const elemento = this.video()?.nativeElement;
    if (!elemento || !elemento.videoWidth) return;

    // Recorte cuadrado desde el centro: la camara da 16:9 y el avatar es redondo.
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

    // Limpiamos el input: si no, elegir el mismo archivo otra vez no dispara el evento.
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
        return 'Diste permiso denegado a la cámara. Habilitala desde el candado de la barra de direcciones.';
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
}