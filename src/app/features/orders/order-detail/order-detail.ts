import {
  Component,
  DestroyRef,
  inject,
  signal,
  OnInit
} from '@angular/core';

import {
  ActivatedRoute,
  RouterLink
} from '@angular/router';

import {
  DatePipe,
  CurrencyPipe
} from '@angular/common';

import {
  takeUntilDestroyed
} from '@angular/core/rxjs-interop';

import { finalize } from 'rxjs';

import {
  OrderApiService
} from '../../../core/services/order/order-api.service';

import {
  OrderResponse
} from '../../../core/models/order-api.model';

import {
  resolveProductImageUrl
} from '../../../core/utils/product-image-url';


@Component({
  selector: 'app-order-detail',

  standalone: true,

  imports: [
    RouterLink,
    DatePipe,
    CurrencyPipe
  ],

  templateUrl: './order-detail.html',

  styleUrl: './order-detail.css'
})

export class OrderDetail implements OnInit {

  private readonly orderApi = inject(OrderApiService);

  private readonly route = inject(ActivatedRoute);

  private readonly destroyRef = inject(DestroyRef);


  order = signal<OrderResponse | null>(null);

  loading = signal(false);

  error = signal('');


  ngOnInit(): void {

    this.loadOrder();

  }


  // RETRIEVE ORDER DETAILS

  loadOrder(): void {

    const orderId =
      this.route.snapshot.paramMap.get('id');

    this.error.set('');

    this.order.set(null);


    if (!orderId) {

      this.error.set('Order ID not found.');

      return;

    }


    this.loading.set(true);


    this.orderApi.getOrderById(orderId)
      .pipe(

        takeUntilDestroyed(this.destroyRef),

        finalize(() => this.loading.set(false))

      )
      .subscribe({

        next: order => {

          this.order.set(order);

        },

        error: () => {

          this.error.set(
            'Unable to retrieve order details.'
          );

        }

      });

  }


  // RESOLVE PRODUCT IMAGE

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