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


export const adminGuard: CanActivateFn = () => {

  const auth = inject(Auth);

  const router = inject(Router);

  return toObservable(auth.isInitializing).pipe(

    // Wait until session restoration completes
    filter(isInitializing => !isInitializing),

    // Complete after receiving the first valid state
    take(1),

    map(() => {

      // User is not authenticated
      if (!auth.isAuthenticated()) {

        return router.createUrlTree([
          '/login'
        ]);

      }

      // User is authenticated but not an Admin
      if (!auth.isAdmin()) {

        return router.createUrlTree([
          '/home'
        ]);

      }

      // Allow Admin access
      return true;

    })

  );

};