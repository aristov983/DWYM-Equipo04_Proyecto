import { Routes } from "@angular/router";


export const entrenadoresRoutes: Routes = [
    {
        path: '',
        title: 'Panel del entrenador',
        loadComponent: async () => {
            const module = await import('./entrenador-dashboard/entrenador-dashboard.page');
            return module.EntrenadorDashboardPage;
        }
    },

    // Rutinas
    {
        path: 'rutinas',
        title: 'Rutinas',
        loadComponent: async () => {
            const module = await import('./entrenador-dashboard/entrenador-rutinas/entrenador-rutinas.page');
            return module.EntrenadorRutinasPage;
        }
    },
    {
        path: 'rutinas/nueva',
        title: 'Nueva rutina',
        loadComponent: async () => {
            const module = await import('./entrenador-dashboard/entrenador-rutinas/entrenador-rutinas-nueva/entrenador-rutinas-nueva.page');
            return module.EntrenadorRutinasNuevaPage;
        }
    },
    {
        path: 'rutinas/asignar',
        title: 'Asignar rutina',
        loadComponent: async () => {
            const module = await import('./entrenador-dashboard/entrenador-rutinas/entrenador-rutinas-asignar/entrenador-rutinas-asignar.page');
            return module.EntrenadorRutinasAsignarPage;
        }
    },
    {
        path: 'rutinas/:id/editar',
        title: 'Editar rutina',
        loadComponent: async () => {
            const module = await import('./entrenador-dashboard/entrenador-rutinas/entrenador-rutinas-nueva/entrenador-rutinas-nueva.page');
            return module.EntrenadorRutinasNuevaPage;
        }
    },
    {
        path: 'rutinas/:id',
        title: 'Detalle de la rutina',
        loadComponent: async () => {
            const module = await import('./entrenador-dashboard/entrenador-rutinas/entrenador-rutinas-detalle/entrenador-rutinas-detalle.page');
            return module.EntrenadorRutinasDetallePage;
        }
    },

    // Socios
    {
        path: 'socios',
        title: 'Mis socios',
        loadComponent: async () => {
            const module = await import('./entrenador-dashboard/entrenador-socios/entrenador-socios.page');
            return module.EntrenadorSociosPage;
        }
    },
    {
        path: 'socios/:id',
        title: 'Detalle del socio',
        loadComponent: async () => {
            const module = await import('./entrenador-dashboard/entrenador-socios/entrenador-socios-detalle/entrenador-socios-detalle.page');
            return module.EntrenadorSociosDetallePage;
        }
    },

]
