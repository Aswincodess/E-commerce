import { inject } from '@angular/core';

import {
    CanActivateFn,
    Router
} from '@angular/router';

import {
    toObservable
} from '@angular/core/rxjs-interop';

import {
    filter,
    take,
    map
} from 'rxjs';

import {
    Auth
} from '../services/auth/auth.service';


export const authGuard: CanActivateFn = () => {

    const auth = inject(Auth);

    const router = inject(Router);


    // WAIT FOR AUTHENTICATION INITIALIZATION

    return toObservable(auth.isInitializing)

        .pipe(

            filter(initializing => !initializing),

            take(1),

            map(() => {

                const user = auth.currentUser();


                // USER NOT AUTHENTICATED

                if (!user) {

                    return router.createUrlTree([
                        '/login'
                    ]);

                }


                // ADMIN CANNOT ACCESS CUSTOMER PAGES

                if (user.role === 'Admin') {

                    return router.createUrlTree([
                        '/admin/dashboard'
                    ]);

                }


                // ALLOW CUSTOMER

                if (user.role === 'Customer') {

                    return true;

                }


                // UNEXPECTED ROLE

                return router.createUrlTree([
                    '/login'
                ]);

            })

        );

};