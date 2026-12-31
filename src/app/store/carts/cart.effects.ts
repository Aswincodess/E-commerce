import { Injectable, inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';

import {
  Observable,
  catchError,
  concat,
  concatMap,
  map,
  of,
  startWith,
  switchMap,
  take,
  takeUntil,
  tap
} from 'rxjs';

import { CartApiService } from '../../core/services/cart/cart-api.service';
import { ToastService } from '../../core/services/toast/toast';

import {
  loadCart,
  loadCartSuccess,
  loadCartFailure,
  addToCart,
  removeFromCart,
  increaseQuantity,
  decreaseQuantity,
  clearCart,
  resetCart,
  cartRequestStarted
} from './cart.actions';

import { selectCartState } from './cart.selectors';

@Injectable()
export class CartEffects {

  private actions$ = inject(Actions);
  private api = inject(CartApiService);
  private store = inject(Store);
  private toast = inject(ToastService);

  cartSession$ = createEffect(() =>
    this.actions$.pipe(

      ofType(loadCart),

      switchMap(({ userId }) =>
        this.actions$.pipe(

          ofType(
            addToCart,
            removeFromCart,
            increaseQuantity,
            decreaseQuantity,
            clearCart
          ),

          startWith(loadCart({ userId })),

          concatMap(action =>
            this.store.select(selectCartState).pipe(

              take(1),

              switchMap(state => {

                let request$: Observable<unknown> = of(null);

                let message = '';

                if (action.type === addToCart.type) {

                  request$ = this.api.addItem(
                    String(action.product.id), 1
                  );

                  message = 'Added to cart';

                } else if (action.type === removeFromCart.type) {

                  request$ = this.api.removeItem(
                    String(action.productId)
                  );

                  message = 'Item removed from cart';

                } else if (action.type === clearCart.type) {

                  request$ = this.api.clearCart();

                  message = 'Cart cleared successfully';

                } else if (
                  action.type === increaseQuantity.type ||
                  action.type === decreaseQuantity.type
                ) {

                  const id = String(action.productId);

                  const item = state.items.find(
                    x => x.productId === id
                  );

                  if (item) {

                    const quantity = item.quantity +
                      (action.type === increaseQuantity.type ? 1 : -1);

                    request$ = quantity <= 0
                      ? this.api.removeItem(id)
                      : this.api.updateQuantity(id, quantity);
                  }
                }

                return concat(
                  of(cartRequestStarted()),

                  request$.pipe(

                    switchMap(() => this.api.getCart()),

                    tap(() => {
                      if (message) this.toast.success(message);
                    }),

                    map(cart =>
                      loadCartSuccess({ userId, cart })
                    ),

                    catchError(error => {

                      const detail =
                        error.error?.detail ?? error.error?.message;

                      const message = typeof detail === 'string'
                        ? detail
                        : 'Unable to update cart. Please retry.';

                      this.toast.error(message);

                      return of(loadCartFailure({
                        error: message
                      }));
                    })
                  )
                );
              })
            )
          ),

          takeUntil(this.actions$.pipe(ofType(resetCart)))
        )
      )
    )
  );
}