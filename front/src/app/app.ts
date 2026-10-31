import { Component, computed, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterOutlet } from '@angular/router';
import { AuthService } from './services/auth.service';
import {
  IonTabBar,
  IonTabButton,
  IonIcon,
  IonContent,
  IonTab,
  IonToolbar,
  IonHeader,
  IonTitle,
  IonTabs,
  IonButtons,
  IonButton,
  IonChip,
  IonAvatar,
  IonLabel,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { grid, newspaper, home, person, logOut, logIn } from 'ionicons/icons';

@Component({
  imports: [
    RouterOutlet,
    RouterLink,
    IonTabBar,
    IonTabButton,
    IonIcon,
    IonContent,
    IonTab,
    IonToolbar,
    IonHeader,
    IonTitle,
    IonTabs,
    IonButtons,
    IonButton,
    IonChip,
    IonAvatar,
    IonLabel,
  ],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {
  private readonly authService = inject(AuthService);
  readonly #router = inject(Router);

  constructor() {
    addIcons({ grid, newspaper, home, person, logOut, logIn });
  }

  protected readonly title = signal('front');

  protected irAlDashboard(): void {
    const targetUrl = this.authService.homeUrl();
    this.#router.navigateByUrl(targetUrl);
  }

  protected async logout(): Promise<void> {
    this.authService.logout();
    await this.#router.navigateByUrl('/inicio');
  }
}
