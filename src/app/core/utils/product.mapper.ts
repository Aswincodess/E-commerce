import { products } from '../models/product.model';

import {
  ProductListResponse,
  ProductDetailResponse
} from '../models/product-api.model';

import {
  resolveProductImageUrl
} from './product-image-url';

export function mapProduct(
  product: ProductListResponse | ProductDetailResponse
): products {

  const detail =
    'images' in product ? product : null;

  const primaryImage =
    resolveProductImageUrl(product.imageUrl);

  const gallery = (detail?.images ?? [])
    .map(image => resolveProductImageUrl(image))
    .filter((image): image is string => image !== null);

  const images = [
    ...new Set([
      ...(primaryImage ? [primaryImage] : []),
      ...gallery
    ])
  ];

  return {
    id: product.id,
    name: product.name,
    price: product.price,
    image: images,
    category: product.category,
    subcategory: product.subCategory,
    brand: product.brand,
    description: detail?.description ?? '',
    specifications: detail?.specifications ?? {},
    stock: product.stock,
    maxQuantity: product.maxQuantity,
    rating: product.rating,
    isDeleted: false
  };
}