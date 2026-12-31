import {
  Component,
  DestroyRef,
  OnInit,
  inject,
  signal
} from '@angular/core';

import { RouterLink } from '@angular/router';

import {
  DatePipe,
  DecimalPipe
} from '@angular/common';

import { finalize } from 'rxjs';

import {
  takeUntilDestroyed
} from '@angular/core/rxjs-interop';

import {
  AdminOrder
} from '../../../core/models/admin-order.model';

import {
  AdminOrderApiService
} from '../../../core/services/order/admin-order-api.service';

import {
  ToastService
} from '../../../core/services/toast/toast';


@Component({
  selector: 'app-orders',
  standalone: true,

  imports: [
    RouterLink,
    DatePipe,
    DecimalPipe
  ],

  templateUrl: './orders.component.html',
  styleUrl: './orders.component.css'
})
export class OrdersComponent implements OnInit {

  private readonly api = inject(AdminOrderApiService);

  private readonly toast = inject(ToastService);

  private readonly destroyRef = inject(DestroyRef);

  orders = signal<AdminOrder[]>([]);

  filteredOrders = this.orders;

  loading = signal(false);

  error = signal('');

  updatingOrderId = signal<string | null>(null);

  paymentFilter = signal('all');

  statusFilter = signal('all');

  searchTerm = signal('');

  page = signal(1);

  totalPages = signal(0);

  totalCount = signal(0);

  totalOrders = signal<number | null>(null);


  ngOnInit(): void {

    this.loadOrders();

    this.api.getOrderStatistics()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({

        next: result =>
          this.totalOrders.set(result.totalOrders),

        error: () => this.totalOrders.set(null)

      });

  }


  loadOrders(page = 1): void {

    if (this.loading()) return;

    this.loading.set(true);

    this.error.set('');

    this.api.getOrders({

      search: this.searchTerm().trim() || undefined,

      status: this.statusFilter() === 'all'
        ? undefined
        : this.statusFilter(),

      paymentStatus: this.paymentFilter() === 'all'
        ? undefined
        : this.paymentFilter(),

      pageNumber: page,
      pageSize: 8

    })
      .pipe(

        takeUntilDestroyed(this.destroyRef),

        finalize(() => this.loading.set(false))

      )
      .subscribe({

        next: result => {

          this.orders.set(result.items);

          this.page.set(result.pageNumber);

          this.totalPages.set(result.totalPages);

          this.totalCount.set(result.totalCount);

        },

        error: () => {

          this.orders.set([]);

          this.error.set('Failed to load orders.');

        }

      });

  }


  setPaymentFilter(value: string): void {

    if (this.loading()) return;

    this.paymentFilter.set(value);

    this.loadOrders(1);

  }


  setStatusFilter(value: string): void {

    if (this.loading()) return;

    this.statusFilter.set(value);

    this.loadOrders(1);

  }


  nextStatus(status: string): string | null {

    switch (status.toLowerCase()) {

      case 'confirmed':
        return 'Processing';

      case 'processing':
        return 'Shipped';

      case 'shipped':
        return 'Delivered';

      default:
        return null;

    }

  }


  changeOrderStatus(
    order: AdminOrder,
    select: HTMLSelectElement
  ): void {

    const status = select.value;

    select.value = '';

    if (

      !status ||
      status !== this.nextStatus(order.status) ||
      this.updatingOrderId() !== null

    ) return;

    if (!window.confirm(`Mark this order as ${status}?`)) return;

    this.updatingOrderId.set(order.orderId);

    this.api.updateStatus(order.orderId, status)
      .pipe(

        takeUntilDestroyed(this.destroyRef),

        finalize(() => this.updatingOrderId.set(null))

      )
      .subscribe({

        next: () => {

          this.toast.success('Order status updated.');

          this.loadOrders(1);

        },

        error: error => {

          this.toast.error(
            error.error?.detail ||
            error.error?.message ||
            'Unable to update order status.'
          );

          this.loadOrders(1);

        }

      });

  }


  statusClass(status: string): string {

    switch (status.toLowerCase()) {

      case 'confirmed':
        return 'bg-[#EEF3F8] text-[#456A94]';

      case 'processing':
      case 'shipped':
        return 'bg-purple-100 text-purple-700';

      case 'delivered':
        return 'bg-[#EAF5ED] text-[#34754B]';

      case 'cancelled':
        return 'bg-[#FBECEC] text-[#B94A48]';

      default:
        return 'bg-[#FFF3E5] text-[#A86619]';

    }

  }

}