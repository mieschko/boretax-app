import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { map, take } from 'rxjs';
import { LoginService } from '../../auth/services/login.service';

/** Lets only a logged-in user in. It waits for the first Firebase auth state, so a page reload works. */
export const authGuard: CanActivateFn = () => {
  const router = inject(Router);
  return inject(LoginService).loggedIn$.pipe(
    take(1),
    map((loggedIn) => loggedIn || router.createUrlTree(['/login'])),
  );
};
