import { Routes } from "@angular/router";


export const adminRoutes: Routes = [
    {
        path: '',
        title: 'Panel del administrador',
        loadComponent: async () => {
            const module = await import('./admin-dashboard/admin-dashboard.page');
            return module.AdminDashboardPage;
        }
    },

    // Socios
    {
        path: 'socios',
        title: 'Socios',
        loadComponent: async () => {
            const module = await import('./admin-dashboard/admin-socios/admin-socios.page');
            return module.AdminSociosPage;
        }
    },
    {
        path: 'socios/nuevo',
        title: 'Nuevo socio',
        loadComponent: async () => {
            const module = await import('./admin-dashboard/admin-socios/admin-socios-nuevo/admin-socios-nuevo.page');
            return module.AdminSociosNuevoPage;
        }
    },
    {
        path: 'socios/:id',
        title: 'Detalle del socio',
        loadComponent: async () => {
            const module = await import('./admin-dashboard/admin-socios/admin-socios-detalle/admin-socios-detalle.page');
            return module.AdminSociosDetallePage;
        }
    },

    // Entrenadores
    {
        path: 'entrenadores',
        title: 'Entrenadores',
        loadComponent: async () => {
            const module = await import('./admin-dashboard/admin-entrenadores/admin-entrenadores.page');
            return module.AdminEntrenadoresPage;
        }
    },
    {
        path: 'entrenadores/crear',
        title: 'Crear entrenador',
        loadComponent: async () => {
            const module = await import('./admin-dashboard/admin-entrenadores/admin-entrenadores-crear/admin-entrenadores-crear.page');
            return module.AdminEntrenadoresCrearPage;
        }
    },
    {
        path: 'entrenadores/:id',
        title: 'Detalle del entrenador',
        loadComponent: async () => {
            const module = await import('./admin-dashboard/admin-entrenadores/admin-entrenadores-detalle/admin-entrenadores-detalle.page');
            return module.AdminEntrenadoresDetallePage;
        }
    },

    // Membresías
    {
        path: 'membresias',
        title: 'Membresías',
        loadComponent: async () => {
            const module = await import('./admin-dashboard/admin-membresias/admin-membresias.page');
            return module.AdminMembresiasPage;
        }
    },
    {
        path: 'membresias/crear',
        title: 'Crear membresía',
        loadComponent: async () => {
            const module = await import('./admin-dashboard/admin-membresias/admin-membresias-crear/admin-membresias-crear.page');
            return module.AdminMembresiasCrearPage;
        }
    },
    {
        path: 'membresias/asignar',
        title: 'Asignar membresía',
        loadComponent: async () => {
            const module = await import('./admin-dashboard/admin-membresias/admin-membresias-asignar/admin-membresias-asignar.page');
            return module.AdminMembresiasAsignarPage;
        }
    },
    {
        path: 'membresias/:id/editar',
        title: 'Editar membresía',
        loadComponent: async () => {
            const module = await import('./admin-dashboard/admin-membresias/admin-membresias-editar/admin-membresias-editar.page');
            return module.AdminMembresiasEditarPage;
        }
    },

    // Pagos
    {
        path: 'pagos',
        title: 'Pagos',
        loadComponent: async () => {
            const module = await import('./admin-dashboard/admin-pagos/admin-pagos.page');
            return module.AdminPagosPage;
        }
    },
    {
        path: 'pagos/registrar',
        title: 'Registrar pago',
        loadComponent: async () => {
            const module = await import('./admin-dashboard/admin-pagos/admin-pagos-registrar/admin-pagos-registrar.page');
            return module.AdminPagosRegistrarPage;
        }
    },
    {
        path: 'pagos/vencidos',
        title: 'Pagos vencidos',
        loadComponent: async () => {
            const module = await import('./admin-dashboard/admin-pagos/admin-pagos-vencidos/admin-pagos-vencidos.page');
            return module.AdminPagosVencidosPage;
        }
    },

    // Novedades
    {
        path: 'novedades',
        title: 'Novedades',
        loadComponent: async () => {
            const module = await import('./admin-dashboard/admin-novedades/admin-novedades.page');
            return module.AdminNovedadesPage;
        }
    },
    {
        path: 'novedades/crear',
        title: 'Crear novedad',
        loadComponent: async () => {
            const module = await import('./admin-dashboard/admin-novedades/admin-novedades-crear/admin-novedades-crear.page');
            return module.AdminNovedadesCrearPage;
        }
    },
    {
        path: 'novedades/:id/editar',
        title: 'Editar novedad',
        loadComponent: async () => {
            const module = await import('./admin-dashboard/admin-novedades/admin-novedades-editar/admin-novedades-editar.page');
            return module.AdminNovedadesEditarPage;
        }
    },

]
