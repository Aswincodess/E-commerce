// PRODUCT LIST RESPONSE

export interface ProductListResponse {

  id: string;
  name: string;
  brand: string;
  price: number;
  imageUrl: string | null;
  category: string;
  subCategory: string;
  rating: number;
  stock: number;
  maxQuantity: number;

}


// PRODUCT DETAIL RESPONSE

export interface ProductDetailResponse
  extends ProductListResponse {

  description: string;
  images: string[];
  specifications: Record<string, string>;

}


// PAGINATED RESPONSE

export interface PagedResponse<T> {

  items: T[];
  totalCount: number;
  pageNumber: number;
  pageSize: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;

}


// PRODUCT FILTERS

export interface ProductQuery {

  search?: string;
  categoryId?: string;
  subCategoryId?: string;
  brand?: string;
  minPrice?: number;
  maxPrice?: number;
  inStock?: boolean;
  sortBy?: string;
  isDescending?: boolean;
  pageNumber?: number;
  pageSize?: number;

}


// SUBCATEGORY RESPONSE

export interface SubCategoryResponse {

  id: string;
  name: string;
  description: string | null;
  categoryId: string;

}


// CATEGORY RESPONSE

export interface CategoryResponse {

  id: string;
  name: string;
  description: string | null;
  subCategories: SubCategoryResponse[];

}