export interface AdminProduct {

  id: string;
  name: string;
  brand: string;
  price: number;
  rating: number;
  stock: number;
  maxQuantity: number;
  categoryId: string;
  subCategoryId: string;
  category: string;
  subCategory: string;
  imageUrl: string | null;
  isDeleted: boolean;
  isCategoryActive: boolean;
  isSubCategoryActive: boolean;
  createdAt: string;
  updatedAt: string | null;

}

export interface AdminProductDetail extends AdminProduct {

  description: string;
  images: string[];
  specifications: Record<string, string>;

}

export interface AdminProductQuery {

  search?: string;
  categoryId?: string;
  subCategoryId?: string;
  brand?: string;
  minPrice?: number;
  maxPrice?: number;
  inStock?: boolean;
  isDeleted?: boolean;
  sortBy?: string;
  isDescending?: boolean;
  pageNumber: number;
  pageSize: number;

}

export interface AdminProductPage {

  items: AdminProduct[];
  totalCount: number;
  pageNumber: number;
  pageSize: number;
  totalPages: number;

}

export interface UpdateProductRequest {

  name: string;
  description: string;
  brand: string;
  price: number;
  maxQuantity: number;
  subCategoryId: string;

}

export interface CreateProductRequest
  extends UpdateProductRequest {

  stock: number;

}

export interface AdminProductImage {

  id: string;
  productId: string;
  imageUrl: string;
  isPrimary: boolean;
  displayOrder: number;

}

export interface AdminSpecification {

  id: string;
  productId: string;
  key: string;
  value: string;

}

export interface SpecificationRequest {

  key: string;
  value: string;

}

export interface ProductCategory {

  id: string;
  name: string;
  description: string | null;
  subCategories: ProductSubCategory[];

}

export interface ProductSubCategory {

  id: string;
  name: string;
  categoryId: string;

}