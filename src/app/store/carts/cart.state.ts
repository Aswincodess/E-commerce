import { CartApiItem } from '../../core/models/cart-api.model';

export interface CartState {
  cartId: string | null;
  userId: string | null;
  items: CartApiItem[];
  totalAmount: number | null;
  totalItems: number;
  canCheckout: boolean;
  productDetailsUnavailable: boolean;
  loading: boolean;
  error: string | null;
}

export const initialCartState: CartState = {
  cartId: null,
  userId: null,
  items: [],
  totalAmount: 0,
  totalItems: 0,
  canCheckout: false,
  productDetailsUnavailable: false,
  loading: false,
  error: null
};