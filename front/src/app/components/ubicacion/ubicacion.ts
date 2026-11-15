import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import {
  IonButton,
  IonCard,
  IonCardContent,
  IonCardHeader,
  IonCardTitle,
  IonIcon,
  IonNote,
  IonSpinner,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { location, navigate, openOutline } from 'ionicons/icons';

/** coordenadas del gym */ 
const GIMNASIO = {
  nombre: 'CENOVA',
  direccion: 'Artigas 1251, Salto, Uruguay',
  lat: -31.3894197,
  lon: -57.9594308,
} as const;

type Estado = 'inicial' | 'buscando' | 'ok' | 'error';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    IonButton,
    IonCard,
    IonCardContent,
    IonCardHeader,
    IonCardTitle,
    IonIcon,
    IonNote,
    IonSpinner,
  ],
  selector: 'app-ubicacion',
  styleUrl: './ubicacion.css',
  templateUrl: './ubicacion.html',
})
export class UbicacionComponent {
  protected readonly gimnasio = GIMNASIO;

  protected readonly estado = signal<Estado>('inicial');
  protected readonly distanciaKm = signal<number | null>(null);
  protected readonly mensajeError = signal<string>('');

  /** enlace de google maps con la ruta hasta el gym */
  protected readonly comoLlegar =
    `https://www.google.com/maps/dir/?api=1&destination=${GIMNASIO.lat},${GIMNASIO.lon}`;

  /** distancia en texto redondeada segun que tan lejos este */
  protected distanciaTexto(): string {
    const km = this.distanciaKm();
    if (km === null) return '';
    if (km < 1) return `${Math.round(km * 1000)} metros`;

    return `${km.toFixed(1)} km`;
  }

  protected calcularDistancia(): void {
    if (!navigator.geolocation) {
      this.estado.set('error');
      this.mensajeError.set('Tu navegador no permite compartir la ubicación.');
      return;
    }

    this.estado.set('buscando');

    navigator.geolocation.getCurrentPosition(
      (posicion) => {
        const km = distanciaEnKm(
          posicion.coords.latitude,
          posicion.coords.longitude,
          GIMNASIO.lat,
          GIMNASIO.lon,
        );

        this.distanciaKm.set(km);
        this.estado.set('ok');
      },
      (error) => {
        this.estado.set('error');
        this.mensajeError.set(mensajeDeError(error));
      },
      { enableHighAccuracy: false, timeout: 10_000, maximumAge: 300_000 },
    );
  }

  constructor() {
    addIcons({ location, navigate, openOutline });
  }
}

/** formula de distancia en km entre dos puntos */
function distanciaEnKm(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number,
): number {
  const RADIO_TIERRA_KM = 6371;
  const aRadianes = (grados: number) => (grados * Math.PI) / 180;

  const dLat = aRadianes(lat2 - lat1);
  const dLon = aRadianes(lon2 - lon1);

  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(aRadianes(lat1)) * Math.cos(aRadianes(lat2)) * Math.sin(dLon / 2) ** 2;

  return RADIO_TIERRA_KM * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function mensajeDeError(error: GeolocationPositionError): string {
  switch (error.code) {
    case error.PERMISSION_DENIED:
      return 'No nos diste permiso para ver tu ubicación. Podés habilitarlo desde la configuración del navegador.';
    case error.POSITION_UNAVAILABLE:
      return 'No pudimos determinar dónde estás. Probá de nuevo con el GPS activado.';
    case error.TIMEOUT:
      return 'La búsqueda tardó demasiado. Probá de nuevo.';
    default:
      return 'No pudimos calcular la distancia.';
  }
}