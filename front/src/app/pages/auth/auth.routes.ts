import { Routes } from '@angular/router';
import { guestGuard } from '../../guards/guest-guard';
import { authenticatedGuard } from '../../guards/authenticated-guard';

export const authRoutes: Routes = [
  {
    path: 'login',
    title: 'Iniciar Sesión',
    canActivate: [guestGuard],
    loadComponent: async () => {
      const module = await import('./login/login.page');
      return module.LoginPage;
    },
  },

  {
    path: 'mi-cuenta',
    title: 'Mi cuenta',
    canActivate: [authenticatedGuard],
    loadComponent: async () => {
      const module = await import('./mi-cuenta/mi-cuenta.page');
      return module.MiCuentaPage;
    },
  },

  {
    path: 'recuperar-password',
    title: 'Recuperar contraseña',
    loadComponent: async () => {
      const module = await import('./recuperar-password/recuperar-password.page');
      return module.RecuperarPasswordPage;
    },
  },
  {
    path: 'restablecer-password',
    title: 'Restablecer contraseña',
    loadComponent: async () => {
      const module = await import('./restablecer-password/restablecer-password.page');
      return module.RestablecerPasswordPage;
    },
  },
  {
    path: 'cambiar-password',
    title: 'Cambiar contraseña',
    canActivate: [authenticatedGuard],
    loadComponent: async () => {
      const module = await import('./cambiar-password/cambiar-password.page');
      return module.CambiarPasswordPage;
    },
  },
];
