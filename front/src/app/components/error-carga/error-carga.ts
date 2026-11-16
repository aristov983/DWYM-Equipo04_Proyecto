import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { IonButton, IonIcon } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { cloudOfflineOutline, refresh } from 'ionicons/icons';

/**
para cargas fallidas donde `@else if (recurso.error())` de un resource()
 */
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [IonButton, IonIcon],
  selector: 'app-error-carga',
  styleUrl: './error-carga.css',
  templateUrl: './error-carga.html',
})
export class ErrorCargaComponent {
  readonly mensaje = input('No pudimos cargar la información.');
  readonly reintentar = output<void>();

  constructor() {
    addIcons({ cloudOfflineOutline, refresh });
  }
}