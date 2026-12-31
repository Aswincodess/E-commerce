import { computed } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';

import { Auth } from '../../core/services/auth/auth.service';

import {
  OrderApiService
} from '../../core/services/order/order-api.service';

import {
  RazorpayService
} from '../../core/services/payment/razorpay.service';

import {
  CheckoutRequest,
  BuyNowRequest,
  CheckoutResponse,
  VerifyPaymentRequest,
  OrderResponse
} from '../../core/models/order-api.model';

import { loadCart } from '../../store/carts/cart.actions';
import { loadProducts } from '../../store/products/products.actions';

import {
  Component,
  inject,
  signal,
  DestroyRef
} from '@angular/core';

import {
  AsyncPipe,
  DecimalPipe
} from '@angular/common';

import { Router, RouterLink } from '@angular/router';

import { Store } from '@ngrx/store';

import {
  takeUntilDestroyed
} from '@angular/core/rxjs-interop';

import { finalize } from 'rxjs';

import {
  selectCartProducts,
  selectCartTotalAmount,
  selectCanCheckout
} from '../../store/carts/cart.selectors';

import { products } from '../../core/models/product.model';

import {
  AddressResponse
} from '../../core/models/profile.model';

import {
  ProfileApiService
} from '../../core/services/user/profile-api.service';


@Component({
  selector: 'app-checkout',
  standalone: true,

  imports: [
    AsyncPipe,
    DecimalPipe,
    RouterLink
  ],

  templateUrl: './checkout.component.html',
  styleUrl: './checkout.component.css'
})
export class CheckoutComponent {

  private store = inject(Store);

  private router = inject(Router);

  private profileApi = inject(ProfileApiService);

  private destroyRef = inject(DestroyRef);


  buyNowProduct: products | null =
    history.state?.buyNowProduct ?? null;


  cartProducts$ =
    this.store.select(selectCartProducts);

  cartTotal$ =
    this.store.select(selectCartTotalAmount);

  canCheckout =
    this.store.selectSignal(selectCanCheckout);


  addresses = signal<AddressResponse[]>([]);

  selectedAddressId = signal('');

  addressLoading = signal(false);

  addressError = signal('');

  private auth = inject(Auth);
  private orderApi = inject(OrderApiService);
  private razorpay = inject(RazorpayService);

  isSubmitting = signal(false);
  attemptStarted = signal(false);
  paymentError = signal('');
  paymentStage = signal('');
  verificationPending = signal(false);

  checkoutResponse = signal<CheckoutResponse | null>(null);

  confirmedOrder = signal<OrderResponse | null>(null);

  private attemptRequest: CheckoutRequest | BuyNowRequest | null = null;

  private paymentProof: VerifyPaymentRequest | null = null;

  canPay = computed(() => {

    if (
      this.isSubmitting() ||
      this.confirmedOrder() ||
      !this.auth.isCustomer()
    ) return false;

    if (this.attemptStarted()) return true;

    if (
      this.addressLoading() ||
      !this.selectedAddressId()
    ) return false;

    return this.buyNowProduct
      ? this.buyNowProduct.stock > 0 &&
      this.buyNowProduct.maxQuantity > 0
      : this.canCheckout();

  });



  constructor() {

    this.loadAddresses();

  }


  // GET SAVED ADDRESSES

  loadAddresses(): void {

    this.addressLoading.set(true);

    this.addressError.set('');

    this.profileApi.getAddresses()
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.addressLoading.set(false))
      )
      .subscribe({

        next: addresses => {

          this.addresses.set(addresses);

          const preferredAddress =
            addresses.find(address => address.isDefault)
            ?? addresses[0];

          this.selectedAddressId.set(
            preferredAddress?.id ?? ''
          );

        },

        error: () => {

          this.addresses.set([]);

          this.selectedAddressId.set('');

          this.addressError.set(
            'Unable to load delivery addresses.'
          );

        }

      });

  }


  // SELECT ADDRESS

  selectAddress(addressId: string): void {

    if (this.attemptStarted()) return;

    if (
      this.addresses().some(
        address => address.id === addressId
      )
    ) {

      this.selectedAddressId.set(addressId);

    }

  }



  // START PAYMENT

  async startPayment(): Promise<void> {

    if (!this.canPay()) return;

    const user = this.auth.currentUser();

    if (!user) return;

    const userId = user.id;

    this.isSubmitting.set(true);
    this.paymentError.set('');

    try {

      if (this.paymentProof) {
        await this.verifyPayment(userId);
        return;
      }

      if (!this.attemptRequest) {

        const request: CheckoutRequest = {
          addressId: this.selectedAddressId(),
          idempotencyKey: crypto.randomUUID()
        };

        this.attemptRequest = this.buyNowProduct

          ? {
            ...request,
            productId: String(this.buyNowProduct.id),
            quantity: 1
          }

          : request;

        this.attemptStarted.set(true);
      }

      let checkout = this.checkoutResponse();

      if (!checkout) {

        this.paymentStage.set('Creating order...');

        const request = this.attemptRequest;

        const operation$ = 'productId' in request

          ? this.orderApi.buyNow(request)

          : this.orderApi.checkout(request);

        checkout = await firstValueFrom(
          operation$.pipe(
            takeUntilDestroyed(this.destroyRef)
          )
        );

        this.checkoutResponse.set(checkout);
      }

      if (
        this.destroyRef.destroyed ||
        this.auth.currentUser()?.id !== userId
      ) return;

      this.paymentStage.set('Opening Razorpay...');

      const response =
        await this.razorpay.openPayment(checkout);

      this.paymentProof = {

        orderId: checkout.orderId,

        razorpayOrderId: response.razorpay_order_id,

        razorpayPaymentId: response.razorpay_payment_id,

        razorpaySignature: response.razorpay_signature
      };

      this.verificationPending.set(true);

      await this.verifyPayment(userId);

    } catch (error) {

      if (this.destroyRef.destroyed) return;

      let message = 'Unable to complete checkout.';

      if (error instanceof HttpErrorResponse) {

        const detail =
          error.error?.detail ?? error.error?.message;

        if (typeof detail === 'string') message = detail;

      } else if (error instanceof Error) {

        message = error.message;

      }

      if (this.verificationPending()) {
        message += ' Do not pay again. Retry verification.';
      }

      this.paymentError.set(message);

    } finally {

      this.isSubmitting.set(false);

      this.paymentStage.set('');

    }

  }

  // VERIFY PAYMENT

  // VERIFY PAYMENT

  private async verifyPayment(userId: string): Promise<void> {

    if (!this.paymentProof) return;

    if (
      this.destroyRef.destroyed ||
      this.auth.currentUser()?.id !== userId
    ) {

      throw new Error('Session changed. Check order status.');

    }

    this.paymentStage.set('Verifying payment...');

    const order = await firstValueFrom(

      this.orderApi.verifyPayment(this.paymentProof)
        .pipe(
          takeUntilDestroyed(this.destroyRef)
        )

    );


    // CHECK SESSION AGAIN

    if (
      this.destroyRef.destroyed ||
      this.auth.currentUser()?.id !== userId
    ) {

      return;

    }


    // VALIDATE ORDER AND PAYMENT STATUS

    if (
      order.orderId !== this.paymentProof.orderId ||
      order.status.toLowerCase() !== 'confirmed' ||
      order.paymentStatus.toLowerCase() !== 'captured'
    ) {

      throw new Error('Order confirmation is pending.');

    }


    // UPDATE PAYMENT STATE

    this.confirmedOrder.set(order);

    this.paymentProof = null;

    this.verificationPending.set(false);


    // REFRESH CART AND PRODUCT DATA

    this.store.dispatch(loadCart({ userId }));

    this.store.dispatch(loadProducts());


    // NAVIGATE TO ORDER SUCCESS PAGE

    await this.router.navigate(['/order-success'], {

      queryParams: {
        orderId: order.orderId
      },

      replaceUrl: true

    });

  }

  // NAVIGATION

  goBackToCart(): void {

    this.router.navigate([
      this.buyNowProduct ? '/products' : '/cart'
    ]);

  }


  editCart(): void {

    this.goBackToCart();


  }




  // IMAGE HANDLING

  getProductImage(product: products): string {

    return Array.isArray(product.image)
      ? product.image[0] ?? ''
      : product.image;

  }

}