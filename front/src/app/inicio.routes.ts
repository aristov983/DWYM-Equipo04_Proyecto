import { Routes } from '@angular/router';

export const inicioRoutes: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./pages/inicio/inicio/inicio.page').then((page) => page.InicioPage),
  },
  {
    path: 'noticias/:id',
    loadComponent: () =>
      import('./pages/inicio/noticia-detalle/noticia-detalle.page').then(
        (page) => page.NoticiaDetallePage,
      ),
  },
];
