import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    redirectTo: 'inicio',
  },
  {
    path: '',
    loadChildren: () =>
      import('./auth.routes').then((routeModule) => routeModule.authRoutes),
  },
  {
    path: 'inicio',
    loadChildren: () =>
      import('./inicio.routes').then((routeModule) => routeModule.inicioRoutes),
  },
  {
    path: 'admin',
    loadChildren: () =>
      import('./admin.routes').then((routeModule) => routeModule.adminRoutes),
  },
  {
    path: 'socio',
    loadChildren: () =>
      import('./socio.routes').then((routeModule) => routeModule.socioRoutes),
  },
  {
    path: 'entrenadores',
    loadChildren: () =>
      import('./entrenadores.routes').then(
        (routeModule) => routeModule.entrenadoresRoutes,
      ),
  },
  {
    path: '**',
    redirectTo: 'inicio',
  },
];
