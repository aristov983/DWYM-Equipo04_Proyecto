import { ChangeDetectionStrategy, Component, viewChild } from '@angular/core';
import { NovedadesPage } from '../novedades/novedades.page';
import { IonContent, ViewWillEnter } from '@ionic/angular';

@Component({
  imports: [NovedadesPage, IonContent],
  selector: 'app-inicio',
  styleUrl: './inicio.page.css',
  templateUrl: './inicio.page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class InicioPage implements ViewWillEnter {
  //BugFix #72 se referencia al hijo y se lo recarga cuando se abre la pagina.
  readonly novedadesComp = viewChild(NovedadesPage);

  ionViewWillEnter(): void {
    this.novedadesComp()?.refresh();
  }
}
