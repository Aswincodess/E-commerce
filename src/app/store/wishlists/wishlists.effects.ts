import { Injectable, inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';

import {
  Observable,
  catchError,
  concat,
  concatMap,
  map,
  of,
  startWith,
  switchMap,
  takeUntil,
  tap
} from 'rxjs';

import {
  WishlistApiService
} from '../../core/services/wishlist/wishlist-api.service';

import {
  ToastService
} from '../../core/services/toast/toast';

import {
  loadWishlist,
  loadWishlistSuccess,
  loadWishlistFailure,
  addToWishlist,
  removeFromWishlist,
  clearWishlist,
  resetWishlist,
  wishlistRequestStarted
} from './wishlists.actions';

@Injectable()
export class WishlistEffects {

  private actions$ = inject(Actions);

  private api = inject(WishlistApiService);

  private toast = inject(ToastService);

  wishlistSession$ = createEffect(() =>
    this.actions$.pipe(

      ofType(loadWishlist),

      switchMap(({ userId }) =>
        this.actions$.pipe(

          ofType(
            addToWishlist,
            removeFromWishlist,
            clearWishlist
          ),

          startWith(loadWishlist({ userId })),

          concatMap(action => {

            let request$: Observable<unknown> = of(null);

            let message = '';

            if (action.type === addToWishlist.type) {

              request$ = this.api.addItem(
                String(action.productId)
              );

              message = 'Added to wishlist';

            } else if (action.type === removeFromWishlist.type) {

              request$ = this.api.removeItem(
                String(action.productId)
              );

              message = 'Removed from wishlist';

            } else if (action.type === clearWishlist.type) {

              request$ = this.api.clearWishlist();

              message = 'Wishlist cleared successfully';
            }

            return concat(

              of(wishlistRequestStarted()),

              request$.pipe(

                switchMap(() => this.api.getWishlist()),

                tap(() => {
                  if (message) this.toast.success(message);
                }),

                map(wishlist =>
                  loadWishlistSuccess({ userId, wishlist })
                ),

                catchError(error => {

                  const detail =
                    error.error?.detail ?? error.error?.message;

                  const message = typeof detail === 'string'
                    ? detail
                    : 'Unable to load or update wishlist.';

                  this.toast.error(message);

                  return of(loadWishlistFailure({
                    error: message
                  }));
                })
              )
            );
          }),

          takeUntil(
            this.actions$.pipe(ofType(resetWishlist))
          )
        )
      )
    )
  );
}