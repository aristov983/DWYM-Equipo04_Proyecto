import { Component, computed, inject, resource } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  IonCard,
  IonCardContent,
  IonCardHeader,
  IonCardTitle,
  IonContent,
  IonIcon,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { card, cash, fitness, newspaper, people } from 'ionicons/icons';
import { AuthService } from '../../../services/auth.service';
import { NovedadService } from '../../../services/novedad.service';
import { UsuarioService } from '../../../services/usuario.service';

@Component({
  imports: [RouterLink, IonCard, IonCardContent, IonCardHeader, IonCardTitle, IonContent, IonIcon],
  selector: 'app-admin-dashboard',
  styleUrl: './admin-dashboard.page.css',
  templateUrl: './admin-dashboard.page.html',
})
export class AdminDashboardPage {
  protected readonly authService = inject(AuthService);
  private usuarioService = inject(UsuarioService);
  private novedadService = inject(NovedadService);

  // Socios: total de usuarios con rol socio
  public sociosResource = resource({
    params: () => ({}),
    loader: () => this.usuarioService.getUsuarios('socio'),
  });

  // Entrenadores: total de usuarios con rol entrenador
  public entrenadoresResource = resource({
    params: () => ({}),
    loader: () => this.usuarioService.getUsuarios('entrenador'),
  });

  // Pagos: socios morosos
  public morososResource = resource({
    params: () => ({}),
    loader: () => this.usuarioService.getSociosPorEstado('moroso'),
  });

  // Novedades: todas (publicadas o no) y solo las publicadas
  public novedadesResource = resource({
    params: () => ({}),
    loader: () => this.novedadService.getTodas(),
  });

  public publicadasResource = resource({
    params: () => ({}),
    loader: () => this.novedadService.getPublicadas(),
  });

  // Si un dato falla o todavía carga, el chip no se muestra.
  protected readonly chipSocios = computed(() => {
    if (!this.sociosResource.hasValue()) return null;
    const n = this.sociosResource.value()?.total ?? 0;
    return `${n} ${n === 1 ? 'socio' : 'socios'}`;
  });

  protected readonly chipEntrenadores = computed(() => {
    if (!this.entrenadoresResource.hasValue()) return null;
    const n = this.entrenadoresResource.value()?.total ?? 0;
    return `${n} ${n === 1 ? 'entrenador' : 'entrenadores'}`;
  });

  protected readonly chipMorosos = computed(() => {
    if (!this.morososResource.hasValue()) return null;
    const n = this.morososResource.value()?.length ?? 0;
    return n === 0 ? 'Todos al día' : `${n} ${n === 1 ? 'moroso' : 'morosos'}`;
  });

  protected readonly chipNovedades = computed(() => {
    if (!this.novedadesResource.hasValue() || !this.publicadasResource.hasValue()) return null;
    const total = this.novedadesResource.value()?.length ?? 0;
    const publicadas = this.publicadasResource.value()?.length ?? 0;
    return `${total} novedades · ${publicadas} publicadas`;
  });

  constructor() {
    addIcons({ card, cash, fitness, newspaper, people });
  }

  public ionViewWillEnter(): void {
    this.sociosResource.reload();
    this.entrenadoresResource.reload();
    this.morososResource.reload();
    this.novedadesResource.reload();
    this.publicadasResource.reload();
  }
}
