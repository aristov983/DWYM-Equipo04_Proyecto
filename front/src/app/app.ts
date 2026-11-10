import { Component, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import {
  IonApp,
  IonTabs,
  IonTabBar,
  IonTabButton,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonButtons,
  IonButton,
  IonChip,
  IonAvatar,
  IonLabel,
  IonIcon,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { grid, newspaper, home, person, logOut, logIn } from 'ionicons/icons';
import { AuthService } from './services/auth.service';

@Component({
  selector: 'app-root',
  templateUrl: './app.html',
  styleUrl: './app.css',
  imports: [
    RouterLink,
    IonApp,
    IonTabs,
    IonTabBar,
    IonTabButton,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonButtons,
    IonButton,
    IonChip,
    IonAvatar,
    IonLabel,
    IonIcon, 
    RouterLinkActive
  ],
})
export class App {
  // protected (no private): el template necesita acceder a authService
  protected readonly authService = inject(AuthService);
  readonly #router = inject(Router);

  constructor() {
    addIcons({ grid, newspaper, home, person, logOut, logIn });
  }

  protected async irAlDashboard(): Promise<void> {
    await this.#router.navigateByUrl(this.authService.homeUrl());
  }

  protected async logout(): Promise<void> {
    this.authService.logout();
    await this.#router.navigateByUrl('/inicio');
  }
}
