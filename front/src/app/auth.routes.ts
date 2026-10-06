import { Routes } from '@angular/router';

export const authRoutes: Routes = [
  {
    path: 'login',
    loadComponent: () =>
      import('./pages/auth/login/login.page').then((page) => page.LoginPage),
  },
  {
    path: 'recuperar-password',
    loadComponent: () =>
      import('./pages/auth/recuperar-password/recuperar-password.page').then(
        (page) => page.RecuperarPasswordPage,
      ),
  },
];
