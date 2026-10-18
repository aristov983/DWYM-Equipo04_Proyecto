import { Routes } from '@angular/router';
import { guestGuard } from '../../guards/guest-guard';

export const authRoutes: Routes = [
  {
    path: 'login',
    title: 'Log in',
    canActivate: [guestGuard],
    loadComponent: async () => {
      const module = await import('./login/login.page');
      return module.LoginPage;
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
];
