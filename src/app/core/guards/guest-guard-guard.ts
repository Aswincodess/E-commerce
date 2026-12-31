import {
  CanActivateFn,
  Router
} from '@angular/router';

import { inject } from '@angular/core';

import { toObservable } from '@angular/core/rxjs-interop';

import {
  filter,
  take,
  map
} from 'rxjs';

import { Auth } from '../services/auth/auth.service';


export const guestGuard: CanActivateFn = () => {

  const auth = inject(Auth);

  const router = inject(Router);

  return toObservable(auth.isInitializing).pipe(

    // Wait until session restoration completes
    filter(isInitializing => !isInitializing),

    // Complete after receiving the first valid state
    take(1),

    map(() => {

      // Allow guests to access login/register
      if (!auth.isAuthenticated()) {

        return true;

      }

      // Redirect authenticated Admin
      if (auth.isAdmin()) {

        return router.createUrlTree([
          '/admin/dashboard'
        ]);

      }

      // Redirect authenticated Customer
      return router.createUrlTree([
        '/home'
      ]);

    })

  );

};