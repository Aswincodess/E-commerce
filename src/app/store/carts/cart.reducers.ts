import { createReducer, on } from '@ngrx/store';
import { initialCartState } from './cart.state';

import {
  loadCart,
  loadCartSuccess,
  loadCartFailure,
  cartRequestStarted,
  resetCart
} from './cart.actions';

export const cartReducer = createReducer(
  initialCartState,

  on(loadCart, (_, { userId }) => ({
    ...initialCartState,
    userId,
    loading: true
  })),

  on(cartRequestStarted, state => ({
    ...state,
    loading: true,
    error: null
  })),

  on(loadCartSuccess, (state, { userId, cart }) => ({
    ...state,
    userId,
    cartId: cart.cartId,
    items: cart.items,
    totalAmount: cart.totalAmount,
    totalItems: cart.totalItems,
    canCheckout: cart.canCheckout,
    productDetailsUnavailable: cart.productDetailsUnavailable,
    loading: false,
    error: null
  })),

  on(loadCartFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error
  })),

  on(resetCart, () => ({ ...initialCartState }))
);