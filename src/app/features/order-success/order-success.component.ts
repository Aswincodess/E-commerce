import {
  Component,
  DestroyRef,
  OnInit,
  inject,
  signal,
  computed
} from '@angular/core';

import {
  ActivatedRoute,
  RouterLink
} from '@angular/router';

import {
  CurrencyPipe,
  DatePipe
} from '@angular/common';

import {
  takeUntilDestroyed
} from '@angular/core/rxjs-interop';

import {
  OrderApiService
} from '../../core/services/order/order-api.service';

import {
  OrderResponse
} from '../../core/models/order-api.model';


@Component({
  selector: 'app-order-success',

  imports: [
    RouterLink,
    CurrencyPipe,
    DatePipe
  ],

  templateUrl: './order-success.component.html',

  styleUrl: './order-success.component.css'
})

export class OrderSuccess implements OnInit {

  private readonly route = inject(ActivatedRoute);

  private readonly orderApi = inject(OrderApiService);

  private readonly destroyRef = inject(DestroyRef);


  order = signal<OrderResponse | null>(null);

  loading = signal(true);

  error = signal('');


  isConfirmed = computed(() => {

    const order = this.order();

    return order !== null &&
      order.status.toLowerCase() === 'confirmed' &&
      order.paymentStatus.toLowerCase() === 'captured';

  });


  ngOnInit(): void {

    this.loadOrder();

  }


  loadOrder(): void {

    const orderId =
      this.route.snapshot.queryParamMap.get('orderId');

    this.error.set('');

    this.order.set(null);

    this.loading.set(true);


    if (!orderId) {

      this.error.set('Order ID is missing.');

      this.loading.set(false);

      return;

    }


    this.orderApi.getOrderById(orderId)
      .pipe(
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({

        next: order => {

          this.order.set(order);

          this.loading.set(false);

        },

        error: () => {

          this.error.set(
            'Unable to retrieve order details.'
          );

          this.loading.set(false);

        }

      });

  }

}