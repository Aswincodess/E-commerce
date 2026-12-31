import {
  WishlistApiItem
} from '../../core/models/wishlist-api.model';

export interface WishlistState {
  userId: string | null;
  items: WishlistApiItem[];
  productIds: (string | number)[];
  totalItems: number;
  loading: boolean;
  error: string | null;
}

export const initialWishlistState: WishlistState = {
  userId: null,
  items: [],
  productIds: [],
  totalItems: 0,
  loading: false,
  error: null
};