import {
  createFeatureSelector,
  createSelector
} from '@ngrx/store';

import { CartState } from './cart.state';
import { selectAllProducts } from '../products/products.selectors';
import { products } from '../../core/models/product.model';
import { resolveProductImageUrl } from '../../core/utils/product-image-url';

export const selectCartState =
  createFeatureSelector<CartState>('cart');

export const selectCartItems = createSelector(
  selectCartState, state => state.items
);

export const selectCartId = createSelector(
  selectCartState, state => state.cartId
);

export const selectCartUserId = createSelector(
  selectCartState, state => state.userId
);

export const selectCartLoading = createSelector(
  selectCartState, state => state.loading
);

export const selectCartError = createSelector(
  selectCartState, state => state.error
);

export const selectCartCount = createSelector(
  selectCartState, state => state.totalItems
);

export const selectCartTotalAmount = createSelector(
  selectCartState, state => state.totalAmount
);

// Temporary compatibility with legacy checkout.
export const selectCartTotal = createSelector(
  selectCartTotalAmount, total => total ?? 0
);

export const selectCanCheckout = createSelector(
  selectCartState, state => state.canCheckout
);

export const selectCartProducts = createSelector(
  selectCartItems,
  selectAllProducts,

  (items, catalogue) => items.map(item => {

    const product = catalogue.find(
      p => String(p.id) === item.productId
    );

    const view: products = {
      id: item.productId,
      name: item.name ?? 'Unavailable product',
      image: resolveProductImageUrl(item.imageUrl) ?? '',
      price: item.unitPrice ?? 0,
      stock: item.availableStock ?? 0,
      maxQuantity: item.maxQuantity ?? 0,
      brand: product?.brand ?? '',
      category: product?.category ?? '',
      subcategory: product?.subcategory ?? '',
      description: '',
      specifications: {},
      rating: product?.rating ?? 0,
      isDeleted: false
    };

    return {
      ...view,
      quantity: item.quantity,
      unitPrice: item.unitPrice,
      subTotal: item.subTotal,
      availabilityStatus: item.availabilityStatus
    };
  })
);