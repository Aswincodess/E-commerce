import { Injectable, inject } from '@angular/core';

import {
  Actions,
  createEffect,
  ofType
} from '@ngrx/effects';

import {
  EMPTY,
  catchError,
  expand,
  map,
  of,
  reduce,
  switchMap
} from 'rxjs';

import {
  loadProducts,
  loadProductsFailure,
  loadProductsSuccess
} from './products.actions';

import {
  ProductApiService
} from '../../core/services/product/product-api.service';

import {
  products
} from '../../core/models/product.model';

import {
  mapProduct
} from '../../core/utils/product.mapper';

@Injectable()
export class ProductsEffects {

  private actions$ = inject(Actions);

  private productApi = inject(ProductApiService);

  loadProduct$ = createEffect(() =>
    this.actions$.pipe(

      ofType(loadProducts),

      switchMap(() =>
        this.productApi.getProducts({
          pageNumber: 1,
          pageSize: 50
        }).pipe(

          expand(response =>
            response.hasNextPage
              ? this.productApi.getProducts({
                  pageNumber: response.pageNumber + 1,
                  pageSize: 50
                })
              : EMPTY
          ),

          reduce(
            (all: products[], response) => [
              ...all,
              ...response.items.map(mapProduct)
            ],
            [] as products[]
          ),

          map(products =>
            loadProductsSuccess({ products })
          ),

          catchError(() =>
            of(loadProductsFailure({
              error: 'Failed to load products.'
            }))
          )
        )
      )
    )
  );
}