import { ChangeDetectionStrategy, Component } from '@angular/core';
import { IonContent } from '@ionic/angular';
import { FooterComponent } from '../../components/footer/footer';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [IonContent, FooterComponent],
  selector: 'app-marca',
  styleUrl: './marca.page.css',
  templateUrl: './marca.page.html',
})
export class MarcaPage {}