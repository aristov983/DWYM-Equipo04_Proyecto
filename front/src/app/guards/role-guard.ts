import { inject } from '@angular/core';
import { CanActivateChildFn, Router } from '@angular/router';
import { RolUsuario } from '../models/usuario-auth';
import { AuthService } from '../services/auth.service';

export const roleGuard =
  (...rolesPermitidos: RolUsuario[]): CanActivateChildFn =>
  () => {
    const authService = inject(AuthService);
    const router = inject(Router);
    const usuario = authService.user();

    if (!usuario) {
      return router.createUrlTree(['/login']);
    }

    if (!rolesPermitidos.includes(usuario.rol)) {
      return router.createUrlTree([authService.homeUrl()]);
    }

    return true;
  };
