import {
  Injectable,
  inject
} from '@angular/core';

import {
  HttpClient,
  HttpParams
} from '@angular/common/http';

import { environment } from '../../../environments/environment';

import {
  AdminProduct,
  AdminProductDetail,
  AdminProductQuery,
  AdminProductPage,
  CreateProductRequest,
  UpdateProductRequest,
  AdminProductImage,
  AdminSpecification,
  SpecificationRequest,
  ProductCategory
} from '../../models/admin-product.model';


@Injectable({
  providedIn: 'root'
})
export class AdminProductApiService {

  private readonly http = inject(HttpClient);

  private readonly root = new URL(
    '/product/api/',
    environment.ordersApiUrl
  ).toString();

  private readonly url =
    `${this.root}admin/products`;


  getProducts(query: AdminProductQuery) {

    let params = new HttpParams();

    for (const [key, value] of Object.entries(query)) {

      if (
        value !== undefined &&
        value !== null &&
        value !== ''
      ) {

        params = params.set(key, String(value));

      }

    }

    return this.http.get<AdminProductPage>(
      this.url,
      { params }
    );

  }


  getProduct(id: string) {

    return this.http.get<AdminProductDetail>(
      `${this.url}/${id}`
    );

  }


  createProduct(request: CreateProductRequest) {

    return this.http.post<AdminProduct>(
      this.url,
      request
    );

  }


  updateProduct(id: string, request: UpdateProductRequest) {

    return this.http.put<void>(
      `${this.url}/${id}`,
      request
    );

  }


  deleteProduct(id: string) {

    return this.http.delete<void>(
      `${this.url}/${id}`
    );

  }


  restoreProduct(id: string) {

    return this.http.patch<void>(
      `${this.url}/${id}/restore`,
      null
    );

  }


  adjustStock(id: string, quantityChange: number) {

    return this.http.patch<void>(
      `${this.url}/${id}/stock`,
      { quantityChange }
    );

  }


  getCategories() {

    return this.http.get<ProductCategory[]>(
      `${this.root}categories`
    );

  }


  getImages(id: string) {

    return this.http.get<AdminProductImage[]>(
      `${this.url}/${id}/images`
    );

  }


  uploadImage(id: string, file: File, isPrimary: boolean) {

    const form = new FormData();

    form.append('file', file);

    form.append('isPrimary', String(isPrimary));

    return this.http.post<AdminProductImage>(
      `${this.url}/${id}/images`,
      form
    );

  }


  deleteImage(id: string, imageId: string) {

    return this.http.delete<void>(
      `${this.url}/${id}/images/${imageId}`
    );

  }


  setPrimaryImage(id: string, imageId: string) {

    return this.http.patch<void>(
      `${this.url}/${id}/images/${imageId}/primary`,
      null
    );

  }


  reorderImages(id: string, imageIds: string[]) {

    return this.http.put<void>(
      `${this.url}/${id}/images/order`,
      { imageIds }
    );

  }


  getSpecifications(id: string) {

    return this.http.get<AdminSpecification[]>(
      `${this.url}/${id}/specifications`
    );

  }


  addSpecification(id: string, request: SpecificationRequest) {

    return this.http.post<AdminSpecification>(
      `${this.url}/${id}/specifications`,
      request
    );

  }


  updateSpecification(
    id: string,
    specificationId: string,
    request: SpecificationRequest
  ) {

    return this.http.put<void>(
      `${this.url}/${id}/specifications/${specificationId}`,
      request
    );

  }


  deleteSpecification(id: string, specificationId: string) {

    return this.http.delete<void>(
      `${this.url}/${id}/specifications/${specificationId}`
    );

  }

}