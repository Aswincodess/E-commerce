import { createAction, props } from '@ngrx/store';

import {
  WishlistApiResponse
} from '../../core/models/wishlist-api.model';

export const loadWishlist = createAction(
  '[Wishlist] Load Wishlist',
  props<{ userId: string }>()
);

export const loadWishlistSuccess = createAction(
  '[Wishlist] Load Wishlist Success',
  props<{
    userId: string;
    wishlist: WishlistApiResponse;
  }>()
);

export const loadWishlistFailure = createAction(
  '[Wishlist] Load Wishlist Failure',
  props<{ error: string }>()
);

export const addToWishlist = createAction(
  '[Wishlist] Add To Wishlist',
  props<{ productId: string | number }>()
);

export const removeFromWishlist = createAction(
  '[Wishlist] Remove From Wishlist',
  props<{ productId: string | number }>()
);

export const clearWishlist =
  createAction('[Wishlist] Clear Wishlist');

export const resetWishlist =
  createAction('[Wishlist] Reset Wishlist');

export const wishlistRequestStarted =
  createAction('[Wishlist] Request Started');