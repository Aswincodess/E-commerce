import {
  Component,
  DestroyRef,
  OnInit,
  inject,
  signal
} from '@angular/core';

import {
  ActivatedRoute,
  RouterLink
} from '@angular/router';

import {
  CurrencyPipe,
  DatePipe
} from '@angular/common';

import { finalize } from 'rxjs';

import {
  takeUntilDestroyed
} from '@angular/core/rxjs-interop';

import {
  AdminOrderDetail,
  OrderCancellation
} from '../../../../core/models/admin-order.model';

import {
  AdminOrderApiService
} from '../../../../core/services/order/admin-order-api.service';

import {
  resolveProductImageUrl
} from '../../../../core/utils/product-image-url';

import {
  ToastService
} from '../../../../core/services/toast/toast';


@Component({
  selector: 'app-order-details',
  standalone: true,

  imports: [
    RouterLink,
    CurrencyPipe,
    DatePipe
  ],

  templateUrl: './orders-detail.component.html',
  styleUrl: './orders-detail.component.css'
})
export class OrderDetailsComponent implements OnInit {

  private readonly api = inject(AdminOrderApiService);

  private readonly route = inject(ActivatedRoute);

  private readonly toast = inject(ToastService);

  private readonly destroyRef = inject(DestroyRef);

  order = signal<AdminOrderDetail | null>(null);

  cancellation = signal<OrderCancellation | null>(null);

  loading = signal(false);

  cancelling = signal(false);

  error = signal('');

  cancellationError = signal('');

  reason = signal('');

  readonly orderId =
    this.route.snapshot.paramMap.get('id') ?? '';


  ngOnInit(): void {

    this.loadOrder();

  }


  loadOrder(): void {

    if (!this.orderId) {

      this.error.set('Order ID not found.');

      return;

    }

    if (this.loading()) return;

    this.loading.set(true);

    this.error.set('');

    this.api.getOrderById(this.orderId)
      .pipe(

        takeUntilDestroyed(this.destroyRef),

        finalize(() => this.loading.set(false))

      )
      .subscribe({

        next: order => {

          this.order.set(order);

          if (order.status.toLowerCase().includes('cancel')) {

            this.loadCancellation();

          }

        },

        error: () => {

          this.error.set('Failed to load order details.');

        }

      });

  }


  loadCancellation(): void {

    this.cancellationError.set('');

    this.api.getCancellation(this.orderId)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({

        next: result => this.cancellation.set(result),

        error: () => {

          this.cancellationError.set(
            'Unable to retrieve cancellation details.'
          );

        }

      });

  }


  canCancel(status: string): boolean {

    return ['confirmed', 'processing'].includes(
      status.toLowerCase()
    ) && !this.cancellation();

  }


  cancelOrder(): void {

    const order = this.order();

    const reason = this.reason().trim();

    if (

      !order ||
      this.cancelling() ||
      this.loading() ||
      !this.canCancel(order.status) ||
      reason.length < 5 ||
      reason.length > 500

    ) return;

    if (!window.confirm(
      'Cancel this order and request the applicable refund?'
    )) return;

    this.cancelling.set(true);

    this.cancellationError.set('');

    this.api.cancelOrder(this.orderId, reason)
      .pipe(

        takeUntilDestroyed(this.destroyRef),

        finalize(() => this.cancelling.set(false))

      )
      .subscribe({

        next: response => {

          const result = response.body;

          if (result) {

            this.cancellation.set(result);

            if (
              response.status === 200 &&
              result.status === 'Cancelled'
            ) {

              this.toast.success('Order cancelled.');

            } else {

              this.toast.success(
                'Cancellation submitted. Check refund status.'
              );

            }

          }

          this.loadOrder();

        },

        error: error => {

          if (
            error.status === 409 &&
            error.error?.orderId === this.orderId
          ) {

            this.cancellation.set(
              error.error as OrderCancellation
            );

          }

          this.cancellationError.set(
            'Cancellation was not confirmed. Refresh and check the refund status before retrying.'
          );

          this.toast.error(
            'Cancellation not completed.'
          );

          this.loadOrder();

        }

      });

  }


  getImage(url: string | null): string {

    return resolveProductImageUrl(url ?? '') ?? '';

  }


  statusClass(status: string): string {

    switch (status.toLowerCase()) {

      case 'confirmed':
        return 'bg-blue-100 text-blue-700';

      case 'processing':
      case 'shipped':
        return 'bg-purple-100 text-purple-700';

      case 'delivered':
        return 'bg-green-100 text-green-700';

      case 'cancelled':
        return 'bg-red-100 text-red-700';

      default:
        return 'bg-yellow-100 text-yellow-700';

    }

  }

}