import {
  createFeatureSelector,
  createSelector
} from '@ngrx/store';

import { WishlistState } from './wishlists.state';

import {
  selectAllProducts
} from '../products/products.selectors';

import { products } from '../../core/models/product.model';

import {
  resolveProductImageUrl
} from '../../core/utils/product-image-url';

export const selectWishlistState =
  createFeatureSelector<WishlistState>('wishlist');

export const selectWishlistProductIds = createSelector(
  selectWishlistState,
  state => state.productIds
);

export const selectWishlistUserId = createSelector(
  selectWishlistState,
  state => state.userId
);

export const selectWishlistId = createSelector(
  selectWishlistState,
  () => null
);

export const selectWishlistLoading = createSelector(
  selectWishlistState,
  state => state.loading
);

export const selectWishlistError = createSelector(
  selectWishlistState,
  state => state.error
);

export const selectWishlistCount = createSelector(
  selectWishlistState,
  state => state.totalItems
);

export const selectIsInWishlist = (productId: string | number) =>
  createSelector(
    selectWishlistProductIds,
    ids => ids.some(id => String(id) === String(productId))
  );

export const selectWishlistProducts = createSelector(
  selectWishlistState,
  selectAllProducts,

  (state, catalogue) => state.items.map(item => {

    const product = catalogue.find(
      p => String(p.id) === item.productId
    );

    const view: products = {
      id: item.productId,
      name: item.name,
      price: item.price,
      image: resolveProductImageUrl(item.imageUrl) ?? '',
      brand: item.brand,
      category: product?.category ?? '',
      subcategory: product?.subcategory ?? '',
      description: product?.description ?? '',
      specifications: product?.specifications ?? {},
      rating: item.rating,
      stock: item.stock,
      maxQuantity: product?.maxQuantity ?? 0,
      isDeleted: !item.isAvailable
    };

    return {
      ...view,
      isAvailable: item.isAvailable
    };
  })
);