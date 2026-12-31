import {
  Component,
  DestroyRef,
  inject,
  signal,
  OnInit
} from '@angular/core';

import {
  CurrencyPipe,
  DatePipe
} from '@angular/common';

import { RouterLink } from '@angular/router';

import {
  takeUntilDestroyed
} from '@angular/core/rxjs-interop';

import { finalize } from 'rxjs';

import {
  OrderApiService
} from '../../core/services/order/order-api.service';

import {
  OrderResponse
} from '../../core/models/order-api.model';

import {
  resolveProductImageUrl
} from '../../core/utils/product-image-url';


@Component({
  selector: 'app-orders',

  standalone: true,

  imports: [
    RouterLink,
    CurrencyPipe,
    DatePipe
  ],

  templateUrl: './orders.component.html',

  styleUrl: './orders.component.css'
})

export class Orders implements OnInit {

  private readonly orderApi = inject(OrderApiService);

  private readonly destroyRef = inject(DestroyRef);


  orders = signal<OrderResponse[]>([]);

  loading = signal(false);

  error = signal('');

  hasMore = signal(true);

  private pageNumber = 1;

  private readonly pageSize = 10;


  ngOnInit(): void {

    this.loadOrders();

  }


  // FETCH ORDERS FROM BACKEND

  loadOrders(): void {

    if (this.loading() || !this.hasMore()) return;

    this.loading.set(true);

    this.error.set('');


    this.orderApi.getOrders(
      this.pageNumber,
      this.pageSize
    )
      .pipe(

        takeUntilDestroyed(this.destroyRef),

        finalize(() => this.loading.set(false))

      )
      .subscribe({

        next: response => {

          this.orders.update(existing => [

            ...existing,

            ...response.filter(order =>
              !existing.some(
                item => item.orderId === order.orderId
              )
            )

          ]);

          this.hasMore.set(
            response.length === this.pageSize
          );

          this.pageNumber++;

        },

        error: () => {

          this.error.set(
            'Unable to retrieve your orders.'
          );

        }

      });

  }


  // DISPLAY PRODUCT IMAGE

  getImage(imageUrl: string | null): string {

    return resolveProductImageUrl(
      imageUrl ?? ''
    ) ?? '';

  }


  // ORDER STATUS STYLING

  getStatusClass(status: string): string {

    switch (status.toLowerCase()) {

      case 'confirmed':
        return 'bg-blue-100 text-blue-700';

      case 'delivered':
        return 'bg-green-100 text-green-700';

      case 'cancelled':
        return 'bg-red-100 text-red-700';

      case 'shipped':
        return 'bg-purple-100 text-purple-700';

      default:
        return 'bg-yellow-100 text-yellow-700';

    }

  }

}