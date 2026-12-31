import { createReducer, on } from '@ngrx/store';
import { initialWishlistState } from './wishlists.state';

import {
  loadWishlist,
  loadWishlistSuccess,
  loadWishlistFailure,
  wishlistRequestStarted,
  resetWishlist
} from './wishlists.actions';

export const wishlistReducer = createReducer(
  initialWishlistState,

  on(loadWishlist, (_, { userId }) => ({
    ...initialWishlistState,
    userId,
    loading: true
  })),

  on(wishlistRequestStarted, state => ({
    ...state,
    loading: true,
    error: null
  })),

  on(loadWishlistSuccess, (state, { userId, wishlist }) => ({
    ...state,
    userId,
    items: wishlist.items,
    productIds: wishlist.items.map(item => item.productId),
    totalItems: wishlist.totalItems,
    loading: false,
    error: null
  })),

  on(loadWishlistFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error
  })),

  on(resetWishlist, () => ({
    ...initialWishlistState
  }))
);