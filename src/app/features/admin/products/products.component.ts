import {
  Component,
  DestroyRef,
  inject,
  signal,
  OnInit
} from '@angular/core';

import { FormsModule } from '@angular/forms';
import { CurrencyPipe } from '@angular/common';
import { RouterLink } from '@angular/router';

import {
  takeUntilDestroyed
} from '@angular/core/rxjs-interop';

import { finalize } from 'rxjs';

import {
  AdminProduct,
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
  selector: 'app-products',
  standalone: true,

  imports: [
    FormsModule,
    CurrencyPipe,
    RouterLink
  ],

  templateUrl: './products.component.html',

  styleUrl: './products.component.css'
})
export class ProductsComponent implements OnInit {

  private readonly api = inject(AdminProductApiService);

  private readonly toast = inject(ToastService);

  private readonly destroyRef = inject(DestroyRef);

  products = signal<AdminProduct[]>([]);

  categories = signal<ProductCategory[]>([]);

  loading = signal(false);

  busy = signal(false);

  error = signal('');

  page = signal(1);

  totalPages = signal(0);

  totalCount = signal(0);

  search = '';

  categoryId = '';

  deletedFilter = 'active';

  stockFilter = 'all';


  ngOnInit(): void {

    this.api.getCategories()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({

        next: items => this.categories.set(items),

        error: () => this.toast.error(
          'Unable to load categories.'
        )

      });

    this.loadProducts();

  }


  loadProducts(page = 1): void {

    if (this.loading()) return;

    this.loading.set(true);

    this.error.set('');

    this.products.set([]);

    this.api.getProducts({

      search: this.search.trim(),

      categoryId: this.categoryId || undefined,

      isDeleted: this.deletedFilter === 'all'
        ? undefined
        : this.deletedFilter === 'deleted',

      inStock: this.stockFilter === 'all'
        ? undefined
        : this.stockFilter === 'in',

      pageNumber: page,

      pageSize: 10

    })
      .pipe(

        takeUntilDestroyed(this.destroyRef),

        finalize(() => this.loading.set(false))

      )
      .subscribe({

        next: result => {

          this.products.set(result.items);

          this.page.set(result.pageNumber);

          this.totalPages.set(result.totalPages);

          this.totalCount.set(result.totalCount);

        },

        error: () => {

          this.error.set('Unable to retrieve products.');

        }

      });

  }


  toggleDeleted(product: AdminProduct): void {

    if (this.busy() || this.loading()) return;

    const action = product.isDeleted
      ? 'restore'
      : 'soft delete';

    if (!window.confirm(`${action}: ${product.name}?`)) return;

    this.busy.set(true);

    const request$ = product.isDeleted

      ? this.api.restoreProduct(product.id)

      : this.api.deleteProduct(product.id);

    request$
      .pipe(

        takeUntilDestroyed(this.destroyRef),

        finalize(() => this.busy.set(false))

      )
      .subscribe({

        next: () => {

          this.toast.success('Product status updated.');

          this.loadProducts(1);

        },

        error: () => {

          this.toast.error('Unable to update product status.');

        }

      });

  }


  image(url: string | null): string {

    return resolveProductImageUrl(url ?? '') ?? '';

  }

}