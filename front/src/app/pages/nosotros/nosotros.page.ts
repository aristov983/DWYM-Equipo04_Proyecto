import { ChangeDetectionStrategy, Component } from '@angular/core';
import { IonAvatar, IonCard, IonCardContent, IonChip, IonCol, IonContent, IonGrid, IonRow, IonText } from '@ionic/angular';
import { FooterComponent } from '../../components/footer/footer';

type Integrante = {
  nombre: string;
  rol: string;
  foto: string;
  bio: string;
};

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [IonContent, FooterComponent, IonAvatar, IonCard, IonCardContent, IonChip, IonCol, IonGrid, IonGrid, IonRow, IonText],
  selector: 'app-nosotros',
  styleUrl: './nosotros.page.css',
  templateUrl: './nosotros.page.html',
})
export class NosotrosPage {
  protected readonly integrantes: Integrante[] = [
    {
      nombre: 'Candela Carbone',
      rol: 'Frontend e identidad visual',
      foto: '/papus/cande.webp',
      bio: 'Diseño de la interfaz, el sistema de marca y la migración del front a Ionic.',
    },
    {
      nombre: 'Emmanuel Aristov',
      rol: 'Backend e infraestructura',
      foto: '/papus/emma.webp',
      bio: 'API en Fastify, modelo de datos y el despliegue en producción.',
    },
    {
      nombre: 'Nicolás Díaz',
      rol: 'Backend y datos',
      foto: '/papus/nico.webp',
      bio: 'Lógica de negocio, consultas a la base y documentación del proyecto.',
    },
  ];
}