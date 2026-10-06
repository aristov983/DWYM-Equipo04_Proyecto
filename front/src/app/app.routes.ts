import { Routes } from '@angular/router';
import { InicioPage } from './pages/inicio/inicio/inicio.page';

export const routes: Routes = [
  { path: '', redirectTo: 'inicio', pathMatch: 'full' },
  { path: 'inicio', title: 'Inicio', component: InicioPage },
  { path: '', loadChildren: async () => (await import('./pages/auth/auth.routes')).authRoutes },
  {
    path: 'admin',
    loadChildren: async () => (await import('./pages/admin/admin.routes')).adminRoutes,
  },
  {
    path: 'entrenador',
    loadChildren: async () =>
      (await import('./pages/entrenadores/entrenadores.routes')).entrenadoresRoutes,
  },
  {
    path: 'socio',
    loadChildren: async () => (await import('./pages/socio/socio.routes')).socioRoutes,
  },
  {
    path: 'novedades',
    loadChildren: async () =>
      (await import('./pages/inicio/novedades/novedades.routes')).novedadesRoutes,
  },
//si se pone una ruta incorrecta
     { path: '**', redirectTo: 'inicio' },
];
