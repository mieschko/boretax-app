import { inject } from '@angular/core';
import { Router, CanActivateFn } from '@angular/router';
import { MessageService } from 'primeng/api';
import { LoginService } from '../../auth/services/login.service';
import { map, take } from 'rxjs';

export const adminGuard: CanActivateFn = () => {
  const loginService = inject(LoginService);
  const router = inject(Router);
  const messageService = inject(MessageService);

  return loginService.getCurrentUserRole().pipe(
    take(1),
    map((role) => {
      if (role === 'admin') {
        return true;
      }
      messageService.add({
        severity: 'warn',
        summary: 'Brak uprawnień',
        detail: 'Ta strona jest dostępna tylko dla administratorów.',
      });
      return router.createUrlTree(['/']);
    }),
  );
};
