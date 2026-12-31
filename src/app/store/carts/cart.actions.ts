import { createAction, props } from '@ngrx/store';
import { products } from '../../core/models/product.model';
import { CartApiResponse } from '../../core/models/cart-api.model';

export const loadCart = createAction(
  '[Cart] Load Cart',
  props<{ userId: string }>()
);

export const loadCartSuccess = createAction(
  '[Cart] Load Cart Success',
  props<{ userId: string; cart: CartApiResponse }>()
);

export const loadCartFailure = createAction(
  '[Cart] Load Cart Failure',
  props<{ error: string }>()
);

export const addToCart = createAction(
  '[Cart] Add To Cart',
  props<{ product: products }>()
);

export const removeFromCart = createAction(
  '[Cart] Remove From Cart',
  props<{ productId: string | number }>()
);

export const increaseQuantity = createAction(
  '[Cart] Increase Quantity',
  props<{ productId: string | number }>()
);

export const decreaseQuantity = createAction(
  '[Cart] Decrease Quantity',
  props<{ productId: string | number }>()
);

export const clearCart = createAction('[Cart] Clear Cart');

export const resetCart = createAction('[Cart] Reset Cart');

export const cartRequestStarted = createAction(
  '[Cart] Request Started'
);