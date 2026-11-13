import { ChangeDetectionStrategy, Component } from '@angular/core';
import { IonCard, IonCardContent, IonCol, IonContent, IonGrid, IonItem, IonLabel, IonList, IonRow, IonText } from '@ionic/angular';
import { FooterComponent } from '../../components/footer/footer';

interface Letra {
  readonly letra: string;
  readonly descripcion: string;
}

interface Color {
  readonly hex: string;
  readonly nombre: string;
  readonly clara: boolean;
}

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [IonContent, FooterComponent, IonCard, IonCardContent, IonCol, IonGrid, IonItem, IonLabel, IonList,IonRow, IonText],
  selector: 'app-marca',
  styleUrl: './marca.page.css',
  templateUrl: './marca.page.html',
})
export class MarcaPage {
  protected readonly letras: readonly Letra[] = [
    {
      letra: 'C',
      descripcion:
        'La forma principal. Una C achatada y de bordes redondeados que sostiene todo el signo.',
    },
    {
      letra: 'E',
      descripcion:
        'El trazo verde que cruza en diagonal. Al cortar la C por el medio, deja a la vista las tres barras horizontales de una E.',
    },
    {
      letra: 'N',
      descripcion:
        'Aparece al girar el conjunto: de costado, los dos brazos de la C unidos por la diagonal dibujan una N.',
    },
  ];

  protected readonly paleta: readonly Color[] = [
    { hex: '#0B1F3B', nombre: 'Azul noche', clara: false },
    { hex: '#16447E', nombre: 'Azul primario', clara: false },
    { hex: '#3BC9A8', nombre: 'Verde acento', clara: false },
    { hex: '#F4F6F9', nombre: 'Gris fondo', clara: true },
  ];
}
