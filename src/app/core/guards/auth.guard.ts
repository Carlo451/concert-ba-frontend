import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

/**
 * Route guard that requires the `concert_auth` cookie (configurable via
 * `environment.authCookieName`). When missing, redirects to `/auth` and
 * preserves the originally requested URL in the `returnUrl` query param.
 */
export const authGuard: CanActivateFn = (_route, state) => {
  const auth = inject(AuthService);
  const router = inject(Router);

  if (auth.hasAuthCookie() || auth.isAuthenticated()) {
    return true;
  }
  return router.createUrlTree(['/auth'], {
    queryParams: { returnUrl: state.url },
  });
};

/**
 * Inverse guard for the auth page itself — if the user is already logged
 * in, send them straight to the events page.
 */
export const guestGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);
  if (auth.hasAuthCookie() || auth.isAuthenticated()) {
    return router.createUrlTree(['/events']);
  }
  return true;
};
