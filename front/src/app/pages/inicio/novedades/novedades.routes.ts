import { Routes } from '@angular/router';

export const novedadesRoutes: Routes = [
  // /novedades
  {
    path: '',
    title: 'Novedades',
    loadComponent: async () => {
      const module = await import('./novedades.page');
      return module.NovedadesPage;
    },
  },
  // /novedades/:id
  {
    path: ':id',
    title: 'Novedad',
    loadComponent: async () => {
      const module = await import('./novedad-detalle/novedad-detalle.page');
      return module.NovedadDetallePage;
    },
  },
];