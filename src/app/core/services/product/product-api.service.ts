import { Injectable, inject } from '@angular/core';

import {
  HttpClient,
  HttpParams
} from '@angular/common/http';

import { Observable, map } from 'rxjs';
import {
  resolveProductImageUrl
} from '../../utils/product-image-url';
import {
  environment
} from '../../../environments/environment';

import {
  ProductListResponse,
  ProductDetailResponse,
  PagedResponse,
  ProductQuery,
  CategoryResponse,
  SubCategoryResponse
} from '../../models/product-api.model';


@Injectable({
  providedIn: 'root'
})
export class ProductApiService {

  private readonly http = inject(HttpClient);

  private readonly apiUrl = environment.productApiUrl;


  // GET PRODUCTS WITH FILTERING AND PAGINATION

  getProducts(
    query: ProductQuery = {}
  ): Observable<PagedResponse<ProductListResponse>> {

    let params = new HttpParams();

    Object.entries(query).forEach(([key, value]) => {

      if (
        value !== undefined &&
        value !== null &&
        value !== ''
      ) {

        params = params.set(key, String(value));

      }

    });

    return this.http.get<PagedResponse<ProductListResponse>>(
      `${this.apiUrl}/products`,
      { params }
    ).pipe(

      map(response => ({

        ...response,

        items: response.items.map(product => ({

          ...product,

          imageUrl: resolveProductImageUrl(
            product.imageUrl
          )

        }))

      }))

    );

  }


  // GET PRODUCT DETAILS
  getProductById(
    id: string
  ): Observable<ProductDetailResponse> {

    return this.http.get<ProductDetailResponse>(
      `${this.apiUrl}/products/${encodeURIComponent(id)}`
    ).pipe(

      map(product => ({

        ...product,

        imageUrl: resolveProductImageUrl(
          product.imageUrl
        ),

        images: product.images
          .map(image => resolveProductImageUrl(image))
          .filter((image): image is string => image !== null)

      }))

    );

  }

  // GET ALL CATEGORIES

  getCategories(): Observable<CategoryResponse[]> {

    return this.http.get<CategoryResponse[]>(
      `${this.apiUrl}/categories`
    );

  }


  // GET CATEGORY BY ID

  getCategoryById(
    id: string
  ): Observable<CategoryResponse> {

    return this.http.get<CategoryResponse>(
      `${this.apiUrl}/categories/${encodeURIComponent(id)}`
    );

  }


  // GET SUBCATEGORIES

  getSubCategories(
    categoryId: string
  ): Observable<SubCategoryResponse[]> {

    return this.http.get<SubCategoryResponse[]>(
      `${this.apiUrl}/categories/${encodeURIComponent(categoryId)}/subcategories`
    );

  }

}