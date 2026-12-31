import { catchError, finalize, shareReplay } from 'rxjs';

import {
  ProductApiService
} from '../../core/services/product/product-api.service';

import {
  mapProduct
} from '../../core/utils/product.mapper';

import {
  Component,
  inject,
  signal
} from '@angular/core';

import {
  ActivatedRoute,
  Router
} from '@angular/router';

import { Store } from '@ngrx/store';

import {
  selectProductById,
  selectAllProducts
} from '../../store/products/products.selectors';

import {
  addToWishlist,
  removeFromWishlist
} from '../../store/wishlists/wishlists.actions';

import {
  selectIsInWishlist
} from '../../store/wishlists/wishlists.selectors';

import {
  switchMap,
  take,
  map,
  of
} from 'rxjs';

import {
  AsyncPipe,
  KeyValuePipe
} from '@angular/common';

import {
  addToCart
} from '../../store/carts/cart.actions';

import {
  selectCartItems
} from '../../store/carts/cart.selectors';

import {
  products
} from '../../core/models/product.model';

import {
  ToastService
} from '../../core/services/toast/toast';

import {
  Auth
} from '../../core/services/auth/auth.service';

import {
  ProductCard
} from '../../shared/product-card/product-card';


@Component({
  selector: 'app-product-details',

  imports: [
    AsyncPipe,
    KeyValuePipe,
    ProductCard
  ],

  templateUrl: './product-details.component.html',

  styleUrl: './product-details.component.css'
})
export class ProductDetails {

  private route = inject(ActivatedRoute);

  private store = inject(Store);

  private router = inject(Router);

  private toastService = inject(ToastService);

  private auth = inject(Auth);


  // Selected product image

  selectedImage = signal(0);


  // Image viewer

  showImageViewer = signal(false);


  // Zoom

  isZooming = signal(false);

  zoomX = signal(50);

  zoomY = signal(50);


  selectImage(index: number): void {

    this.selectedImage.set(index);

  }


  // Mouse position for zoom

  onImageMove(
    event: MouseEvent
  ): void {

    const target =
      event.currentTarget as HTMLElement;

    const rect =
      target.getBoundingClientRect();


    const x =
      ((event.clientX - rect.left) /
        rect.width) * 100;

    const y =
      ((event.clientY - rect.top) /
        rect.height) * 100;


    this.zoomX.set(
      Math.max(
        0,
        Math.min(100, x)
      )
    );

    this.zoomY.set(
      Math.max(
        0,
        Math.min(100, y)
      )
    );

    this.isZooming.set(true);

  }


  // Remove zoom

  onImageLeave(): void {

    this.isZooming.set(false);

  }


  // Open full image viewer

  openImageViewer(): void {

    this.showImageViewer.set(true);

  }


  // Close full image viewer

  closeImageViewer(): void {

    this.showImageViewer.set(false);

  }


  goBackToProducts(): void {

    this.router.navigate([
      '/products'
    ]);

  }


  private productApi = inject(ProductApiService);

  detailLoading = signal(true);

  detailError = signal('');

  // Product details from backend

  product$ = this.route.paramMap.pipe(

    switchMap(params => {

      const id = params.get('id');

      this.selectedImage.set(0);
      this.detailError.set('');

      if (!id) {
        this.detailLoading.set(false);
        this.detailError.set('Product not found.');
        return of(undefined);
      }

      this.detailLoading.set(true);

      return this.productApi.getProductById(id).pipe(

        map(product => mapProduct(product)),

        catchError(error => {

          this.detailError.set(
            error.status === 404
              ? 'Product not found.'
              : 'Unable to load product details.'
          );

          return of(undefined);
        }),

        finalize(() => this.detailLoading.set(false))
      );
    }),

    shareReplay({
      bufferSize: 1,
      refCount: true
    })
  );


  // Related products

  relatedProducts$ =
    this.product$.pipe(

      switchMap(product => {

        if (!product) {

          return of([]);

        }


        return this.store
          .select(selectAllProducts)
          .pipe(

            map(allProducts => {

              const sameSubcategory =
                allProducts.filter(
                  otherProduct =>

                    !otherProduct.isDeleted &&

                    otherProduct.id !==
                    product.id &&

                    otherProduct.subcategory ===
                    product.subcategory
                );


              if (
                sameSubcategory.length > 0
              ) {

                return sameSubcategory
                  .slice(0, 4);

              }


              return allProducts
                .filter(
                  otherProduct =>

                    !otherProduct.isDeleted &&

                    otherProduct.id !==
                    product.id &&

                    otherProduct.category ===
                    product.category
                )
                .slice(0, 4);

            })

          );

      })

    );


  // Toggle wishlist

  toggleWishlist(
    productId: string | number
  ): void {

    if (
      !this.auth.currentUser()
    ) {

      this.router.navigate([
        '/login'
      ]);

      return;

    }


    this.store
      .select(
        selectIsInWishlist(productId)
      )
      .pipe(take(1))
      .subscribe(
        isInWishlist => {

          if (isInWishlist) {

            this.store.dispatch(
              removeFromWishlist({
                productId
              })
            );


            

          } else {

            this.store.dispatch(
              addToWishlist({
                productId
              })
            );


            

          }

        }
      );

  }


  // Check whether product is in wishlist

  isInWishlist(
    productId: string | number
  ) {

    return this.store.select(
      selectIsInWishlist(productId)
    );

  }


  // Add product to cart

  addProductToCart(
    product: products
  ): void {

    if (
      !this.auth.currentUser()
    ) {

      this.router.navigate([
        '/login'
      ]);

      return;

    }


    if (!product) {

      this.toastService.error(
        'Unable to add this product to cart.'
      );

      return;

    }


    // Prevent deleted products

    if (product.isDeleted) {

      this.toastService.error(
        'This product is no longer available.'
      );

      return;

    }


    if (
      product.stock <= 0
    ) {

      this.toastService.error(
        'This product is currently out of stock.'
      );

      return;

    }


    this.store
      .select(selectCartItems)
      .pipe(take(1))
      .subscribe(items => {

        const existingItem =
          items.find(
            item =>
              String(item.productId) ===
              String(product.id)
          );


        // Product is already in cart

        if (existingItem) {

          this.toastService.success(
            'Product is already in your cart'
          );

          return;

        }


        // Add product with quantity 1

        this.store.dispatch(
          addToCart({
            product
          })
        );


        

      });

  }


  // Buy Now

  buyNow(
    product: products
  ): void {

    if (
      !this.auth.currentUser()
    ) {

      this.router.navigate([
        '/login'
      ]);

      return;

    }


    if (!product) {

      this.toastService.error(
        'Unable to buy this product.'
      );

      return;

    }


    // Prevent deleted products

    if (product.isDeleted) {

      this.toastService.error(
        'This product is no longer available.'
      );

      return;

    }


    if (
      product.stock <= 0
    ) {

      this.toastService.error(
        'This product is currently out of stock.'
      );

      return;

    }


    this.router.navigate(
      ['/checkout'],
      {
        state: {
          buyNowProduct: product
        }
      }
    );

  }


  // Convert single image to array

  getProductImages(
    product: products
  ): string[] {

    return Array.isArray(
      product.image
    )
      ? product.image
      : [product.image];

  }

}