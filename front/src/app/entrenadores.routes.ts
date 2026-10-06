import { Routes } from '@angular/router';

export const entrenadoresRoutes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    redirectTo: 'socios',
  },
  {
    path: 'socios',
    loadComponent: () =>
      import('./pages/entrenadores/entrenador-socios/entrenador-socios.page').then(
        (page) => page.EntrenadorSociosPage,
      ),
  },
  {
    path: 'socios/:id',
    loadComponent: () =>
      import(
        './pages/entrenadores/entrenador-socios-detalle/entrenador-socios-detalle.page'
      ).then((page) => page.EntrenadorSociosDetallePage),
  },
  {
    path: 'rutinas',
    loadComponent: () =>
      import('./pages/entrenadores/entrenador-rutinas/entrenador-rutinas.page').then(
        (page) => page.EntrenadorRutinasPage,
      ),
  },
  {
    path: 'rutinas/nueva',
    loadComponent: () =>
      import(
        './pages/entrenadores/entrenador-rutinas-nueva/entrenador-rutinas-nueva.page'
      ).then((page) => page.EntrenadorRutinasNuevaPage),
  },
  {
    path: 'rutinas/asignar',
    loadComponent: () =>
      import(
        './pages/entrenadores/entrenador-rutinas-asignar/entrenador-rutinas-asignar.page'
      ).then((page) => page.EntrenadorRutinasAsignarPage),
  },
  {
    path: 'rutinas/:id',
    loadComponent: () =>
      import(
        './pages/entrenadores/entrenador-rutinas-detalle/entrenador-rutinas-detalle.page'
      ).then((page) => page.EntrenadorRutinasDetallePage),
  },
];
