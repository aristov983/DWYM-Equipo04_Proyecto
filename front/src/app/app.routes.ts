import { Routes } from '@angular/router';
import { InicioPage } from './pages/inicio/inicio/inicio.page';
import { roleGuard } from './guards/role-guard';

export const routes: Routes = [
  { path: '', redirectTo: 'inicio', pathMatch: 'full' },
  { path: 'inicio', title: 'Inicio', component: InicioPage },
  { path: '', loadChildren: async () => (await import('./pages/auth/auth.routes')).authRoutes },
  {
    path: 'admin',
    canActivateChild: [roleGuard('administrador')],
    loadChildren: async () => (await import('./pages/admin/admin.routes')).adminRoutes,
  },
  {
    path: 'entrenador',
    canActivateChild: [roleGuard('entrenador', 'administrador')],
    loadChildren: async () =>
      (await import('./pages/entrenadores/entrenadores.routes')).entrenadoresRoutes,
  },
  {
    path: 'socio',
    canActivateChild: [roleGuard('socio', 'administrador')],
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
