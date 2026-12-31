import {
  Component,
  DestroyRef,
  inject,
  signal,
  OnInit
} from '@angular/core';

import {
  ActivatedRoute,
  Router,
  RouterLink
} from '@angular/router';

import { FormsModule } from '@angular/forms';
import { CurrencyPipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';

import {
  forkJoin,
  of,
  switchMap,
  finalize,
  Observable
} from 'rxjs';

import {
  takeUntilDestroyed
} from '@angular/core/rxjs-interop';

import {
  AdminProduct,
  AdminProductDetail,
  AdminProductImage,
  AdminSpecification,
  CreateProductRequest,
  UpdateProductRequest,
  ProductCategory
} from '../../../core/models/admin-product.model';

import {
  AdminProductApiService
} from '../../../core/services/product/admin-product-api.service';

import {
  resolveProductImageUrl
} from '../../../core/utils/product-image-url';

import {
  ToastService
} from '../../../core/services/toast/toast';


@Component({
  selector: 'app-admin-product-editor',
  standalone: true,

  imports: [
    RouterLink,
    FormsModule,
    CurrencyPipe
  ],

  templateUrl: './admin-product-editor.html'
})
export class AdminProductEditor implements OnInit {

  private readonly api = inject(AdminProductApiService);

  private readonly route = inject(ActivatedRoute);

  private readonly router = inject(Router);

  private readonly toast = inject(ToastService);

  private readonly destroyRef = inject(DestroyRef);

  readonly id = this.route.snapshot.paramMap.get('id');

  readonly isCreate = !this.id;

  readonly editable = this.isCreate ||
    (this.route.snapshot.routeConfig?.path?.includes('/edit/') ?? false);

  product = signal<AdminProductDetail | null>(null);

  categories = signal<ProductCategory[]>([]);

  images = signal<AdminProductImage[]>([]);

  specifications = signal<AdminSpecification[]>([]);

  loading = signal(false);

  categoriesLoading = signal(false);

  busy = signal(false);

  error = signal('');

  stockChange = 0;

  selectedFile: File | null = null;

  primaryImage = false;

  specKey = '';

  specValue = '';

  form: CreateProductRequest = {

    name: '',
    description: '',
    brand: '',
    price: 0,
    stock: 0,
    maxQuantity: 5,
    subCategoryId: ''

  };


  ngOnInit(): void {

    this.loadCategories();

    if (this.id) this.loadProduct();

  }


  loadCategories(): void {

    this.categoriesLoading.set(true);

    this.api.getCategories()
      .pipe(

        takeUntilDestroyed(this.destroyRef),

        finalize(() => this.categoriesLoading.set(false))

      )
      .subscribe({

        next: result => this.categories.set(result),

        error: () => this.toast.error(
          'Unable to retrieve categories.'
        )

      });

  }


  hasSelectedCategory(): boolean {

    return this.categories().some(category =>

      category.subCategories.some(
        sub => sub.id === this.form.subCategoryId
      )

    );

  }


  loadProduct(resetForm = true): void {

    const id = this.id;

    if (!id) return;

    this.loading.set(true);

    this.error.set('');

    this.api.getProduct(id)
      .pipe(

        switchMap(product => {

          if (product.isDeleted) {

            return of({
              product,
              images: [] as AdminProductImage[],
              specifications: [] as AdminSpecification[]
            });

          }

          return forkJoin({

            product: of(product),

            images: this.api.getImages(id),

            specifications: this.api.getSpecifications(id)

          });

        }),

        takeUntilDestroyed(this.destroyRef),

        finalize(() => this.loading.set(false))

      )
      .subscribe({

        next: result => {

          this.product.set(result.product);

          this.images.set(
            [...result.images].sort(
              (a, b) => a.displayOrder - b.displayOrder
            )
          );

          this.specifications.set(result.specifications);

          if (resetForm) {

            const p = result.product;

            this.form = {

              name: p.name,
              description: p.description,
              brand: p.brand,
              price: p.price,
              stock: p.stock,
              maxQuantity: p.maxQuantity,
              subCategoryId: p.subCategoryId

            };

          }

        },

        error: error => {

          this.error.set(this.message(
            error,
            'Unable to retrieve product details.'
          ));

        }

      });

  }


  private message(error: unknown, fallback: string): string {

    if (error instanceof HttpErrorResponse) {

      const detail = error.error?.detail ?? error.error?.message;

      if (typeof detail === 'string') return detail;

    }

    return fallback;

  }


  save(): void {

    if (
      !this.editable ||
      this.busy() ||
      this.loading() ||
      this.product()?.isDeleted
    ) return;

    const request: UpdateProductRequest = {

      name: this.form.name.trim(),
      description: this.form.description.trim(),
      brand: this.form.brand.trim(),
      price: this.form.price,
      maxQuantity: this.form.maxQuantity,
      subCategoryId: this.form.subCategoryId

    };

    if (

      !request.name ||
      request.name.length > 200 ||
      !request.description ||
      request.description.length > 3000 ||
      !request.brand ||
      request.brand.length > 100 ||
      !Number.isFinite(request.price) ||
      request.price <= 0 ||
      !Number.isInteger(request.maxQuantity) ||
      request.maxQuantity < 1 ||
      request.maxQuantity > 2147483647 ||
      !request.subCategoryId ||
      (this.isCreate && (
        !Number.isInteger(this.form.stock) ||
        this.form.stock < 0 ||
        this.form.stock > 2147483647
      ))

    ) {

      this.toast.error('Enter valid product information.');

      return;

    }

    const request$: Observable<AdminProduct | void> = this.id

      ? this.api.updateProduct(this.id, request)

      : this.api.createProduct({
          ...request,
          stock: this.form.stock
        });

    this.busy.set(true);

    request$
      .pipe(

        takeUntilDestroyed(this.destroyRef),

        finalize(() => this.busy.set(false))

      )
      .subscribe({

        next: result => {

          this.toast.success('Product saved successfully.');

          const productId = this.id || (result && result.id);

          if (productId) {

            void this.router.navigate(
              ['/admin/products', productId],
              { replaceUrl: true }
            );

          } else {

            void this.router.navigate(['/admin/products']);

          }

        },

        error: error => {

          this.toast.error(this.message(
            error,
            'Unable to save product.'
          ));

        }

      });

  }


  private execute(
    request$: Observable<unknown>,
    success: string,
    after?: () => void
  ): void {

    if (this.busy() || this.loading()) return;

    this.busy.set(true);

    request$
      .pipe(

        takeUntilDestroyed(this.destroyRef),

        finalize(() => this.busy.set(false))

      )
      .subscribe({

        next: () => {

          this.toast.success(success);

          after?.();

          this.loadProduct(false);

        },

        error: error => {

          this.toast.error(this.message(
            error,
            'Operation failed. Refresh before retrying.'
          ));

        }

      });

  }


  adjustStock(): void {

    if (!this.id) return;

    const quantity = this.stockChange;

    if (
      !Number.isInteger(quantity) ||
      quantity === 0 ||
      Math.abs(quantity) > 100000
    ) {

      this.toast.error('Enter a valid stock adjustment.');

      return;

    }

    if (!window.confirm(`Adjust stock by ${quantity}?`)) return;

    this.execute(

      this.api.adjustStock(this.id, quantity),

      'Stock updated.',

      () => this.stockChange = 0

    );

  }


  selectImage(event: Event): void {

    const input = event.target as HTMLInputElement;

    this.selectedFile = input.files?.[0] ?? null;

  }


  uploadImage(): void {

    if (!this.id || !this.selectedFile) return;

    const file = this.selectedFile;

    if (
      !['image/jpeg', 'image/png', 'image/webp'].includes(file.type) ||
      file.size === 0 ||
      file.size > 5 * 1024 * 1024
    ) {

      this.toast.error(
        'Select a JPEG, PNG or WebP image under 5 MB.'
      );

      return;

    }

    this.execute(

      this.api.uploadImage(this.id, file, this.primaryImage),

      'Image uploaded successfully.',

      () => {

        this.selectedFile = null;

        this.primaryImage = false;

      }

    );

  }


  deleteImage(imageId: string): void {

    if (!this.id) return;

    if (!window.confirm('Delete this image?')) return;

    this.execute(
      this.api.deleteImage(this.id, imageId),
      'Image deleted.'
    );

  }


  setPrimary(imageId: string): void {

    if (!this.id) return;

    this.execute(
      this.api.setPrimaryImage(this.id, imageId),
      'Primary image updated.'
    );

  }


  moveImage(index: number, direction: number): void {

    if (!this.id) return;

    const ordered = [...this.images()];

    const target = index + direction;

    if (target < 0 || target >= ordered.length) return;

    [ordered[index], ordered[target]] = [
      ordered[target], ordered[index]
    ];

    this.execute(

      this.api.reorderImages(
        this.id,
        ordered.map(image => image.id)
      ),

      'Image order updated.'

    );

  }


  addSpecification(): void {

    if (!this.id) return;

    const key = this.specKey.trim();

    const value = this.specValue.trim();

    if (
      !key || !value ||
      key.length > 100 ||
      value.length > 500
    ) {

      this.toast.error('Enter valid specification details.');

      return;

    }

    this.execute(

      this.api.addSpecification(this.id, { key, value }),

      'Specification added.',

      () => {

        this.specKey = '';

        this.specValue = '';

      }

    );

  }


  updateSpecification(spec: AdminSpecification): void {

    if (!this.id) return;

    const key = spec.key.trim();

    const value = spec.value.trim();

    if (
      !key || !value ||
      key.length > 100 ||
      value.length > 500
    ) {

      this.toast.error('Enter valid specification details.');

      return;

    }

    this.execute(

      this.api.updateSpecification(
        this.id,
        spec.id,
        { key, value }
      ),

      'Specification updated.'

    );

  }


  removeSpecification(specId: string): void {

    if (!this.id) return;

    if (!window.confirm('Delete this specification?')) return;

    this.execute(

      this.api.deleteSpecification(this.id, specId),

      'Specification deleted.'

    );

  }


  image(url: string | null): string {

    return resolveProductImageUrl(url ?? '') ?? '';

  }

}