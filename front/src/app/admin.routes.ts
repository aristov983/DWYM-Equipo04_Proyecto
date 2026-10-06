import { Routes } from '@angular/router';

export const adminRoutes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    redirectTo: 'dashboard',
  },
  {
    path: 'dashboard',
    loadComponent: () =>
      import('./pages/admin/admin-dashboard/admin-dashboard.page').then(
        (page) => page.AdminDashboardPage,
      ),
  },
  {
    path: 'novedades',
    loadComponent: () =>
      import('./pages/admin/admin-novedades/admin-novedades.page').then(
        (page) => page.AdminNovedadesPage,
      ),
  },
  {
    path: 'novedades/crear',
    loadComponent: () =>
      import('./pages/admin/admin-novedades-crear/admin-novedades-crear.page').then(
        (page) => page.AdminNovedadesCrearPage,
      ),
  },
  {
    path: 'novedades/editar/:id',
    loadComponent: () =>
      import('./pages/admin/admin-novedades-editar/admin-novedades-editar.page').then(
        (page) => page.AdminNovedadesEditarPage,
      ),
  },
  {
    path: 'socios',
    loadComponent: () =>
      import('./pages/admin/admin-socios/admin-socios.page').then(
        (page) => page.AdminSociosPage,
      ),
  },
  {
    path: 'socios/nuevo',
    loadComponent: () =>
      import('./pages/admin/admin-socios-nuevo/admin-socios-nuevo.page').then(
        (page) => page.AdminSociosNuevoPage,
      ),
  },
  {
    path: 'socios/:id',
    loadComponent: () =>
      import('./pages/admin/admin-socios-detalle/admin-socios-detalle.page').then(
        (page) => page.AdminSociosDetallePage,
      ),
  },
  {
    path: 'pagos',
    loadComponent: () =>
      import('./pages/admin/admin-pagos/admin-pagos.page').then(
        (page) => page.AdminPagosPage,
      ),
  },
  {
    path: 'pagos/registrar',
    loadComponent: () =>
      import('./pages/admin/admin-pagos-registrar/admin-pagos-registrar.page').then(
        (page) => page.AdminPagosRegistrarPage,
      ),
  },
  {
    path: 'pagos/vencidos',
    loadComponent: () =>
      import('./pages/admin/admin-pagos-vencidos/admin-pagos-vencidos.page').then(
        (page) => page.AdminPagosVencidosPage,
      ),
  },
  {
    path: 'membresias/crear',
    loadComponent: () =>
      import('./pages/admin/admin-membresias-crear/admin-membresias-crear.page').then(
        (page) => page.AdminMembresiasCrearPage,
      ),
  },
  {
    path: 'membresias/editar/:id',
    loadComponent: () =>
      import('./pages/admin/admin-membresias-editar/admin-membresias-editar.page').then(
        (page) => page.AdminMembresiasEditarPage,
      ),
  },
  {
    path: 'membresias/asignar',
    loadComponent: () =>
      import('./pages/admin/admin-membresias-asignar/admin-membresias-asignar.page').then(
        (page) => page.AdminMembresiasAsignarPage,
      ),
  },
  {
    path: 'entrenadores/crear',
    loadComponent: () =>
      import('./pages/admin/admin-entrenadores-crear/admin-entrenadores-crear.page').then(
        (page) => page.AdminEntrenadoresCrearPage,
      ),
  },
  {
    path: 'entrenadores/:id',
    loadComponent: () =>
      import('./pages/admin/admin-entrenadores-detalle/admin-entrenadores-detalle.page').then(
        (page) => page.AdminEntrenadoresDetallePage,
      ),
  },
];
