import { Routes } from "@angular/router";


export const socioRoutes: Routes = [
    {
        path: '',
        title: 'Dashboard del socio',
        loadComponent: async () => {
            const module = await import('./socio-dashboard/socio-dashboard.page');
            return module.SocioDashboardPage;
        }
    },
    {
        path: 'perfil',
        title: 'Mi perfil',
        loadComponent: async () => {
            const module = await import('./socio-dashboard/socio-perfil/socio-perfil.page');
            return module.SocioPerfilPage;
        }
    },
    {
        path: 'perfil/editar',
        title: 'Editar perfil',
        loadComponent: async () => {
            const module = await import('./socio-dashboard/socio-editar/socio-editar.page');
            return module.SocioEditarPage;
        }
    },
    {
        path: 'mi-rutina',
        title: 'Mi rutina',
        loadComponent: async () => {
            const module = await import('./socio-dashboard/socio-mi-rutina/socio-mi-rutina.page');
            return module.SocioMiRutinaPage;
        }
    },
    {
        path: 'pagos',
        title: 'Mis pagos',
        loadComponent: async () => {
            const module = await import('./socio-dashboard/socio-pagos/socio-pagos.page');
            return module.SocioPagosPage;
        }
    },

]
