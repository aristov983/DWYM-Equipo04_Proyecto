import { Routes } from '@angular/router';

export const socioRoutes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    redirectTo: 'perfil',
  },
  {
    path: 'perfil',
    loadComponent: () =>
      import('./pages/socio/socio-perfil/socio-perfil.page').then(
        (page) => page.SocioPerfilPage,
      ),
  },
  {
    path: 'pagos',
    loadComponent: () =>
      import('./pages/socio/socio-pagos/socio-pagos.page').then(
        (page) => page.SocioPagosPage,
      ),
  },
  {
    path: 'mi-rutina',
    loadComponent: () =>
      import('./pages/socio/socio-mi-rutina/socio-mi-rutina.page').then(
        (page) => page.SocioMiRutinaPage,
      ),
  },
  {
    path: 'editar',
    loadComponent: () =>
      import('./pages/socio/socio-editar/socio-editar.page').then(
        (page) => page.SocioEditarPage,
      ),
  },
];
