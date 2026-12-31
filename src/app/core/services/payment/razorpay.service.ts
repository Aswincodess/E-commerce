import { Injectable } from '@angular/core';

import {
  CheckoutResponse
} from '../../models/order-api.model';

export interface RazorpayCallback {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}

interface RazorpayOptions {
  key: string;
  amount: number;
  currency: string;
  name: string;
  order_id: string;

  handler: (response: RazorpayCallback) => void;

  modal: {
    confirm_close: boolean;
    ondismiss: () => void;
  };

  theme: {
    color: string;
  };
}

type RazorpayConstructor =
  new (options: RazorpayOptions) => {
    open(): void;
  };

type RazorpayWindow = Window & {
  Razorpay?: RazorpayConstructor;
};

@Injectable({ providedIn: 'root' })
export class RazorpayService {

  private loading?: Promise<void>;

  private loadScript(): Promise<void> {

    const host = window as RazorpayWindow;

    if (host.Razorpay) return Promise.resolve();

    if (!this.loading) {

      this.loading = new Promise<void>((resolve, reject) => {

        const script = document.createElement('script');

        script.src = 'https://checkout.razorpay.com/v1/checkout.js';

        script.async = true;

        script.onload = () => {
          if (host.Razorpay) {
            resolve();
          } else {
            script.remove();
            reject(new Error('Razorpay SDK unavailable.'));
          }
        };

        script.onerror = () => {
          script.remove();
          reject(new Error('Unable to load Razorpay.'));
        };

        document.head.appendChild(script);

      }).catch(error => {
        this.loading = undefined;
        throw error;
      });

    }

    return this.loading;

  }

  async openPayment(
    checkout: CheckoutResponse
  ): Promise<RazorpayCallback> {

    if (
      !checkout.razorpayOrderId ||
      !checkout.razorpayKeyId.startsWith('rzp_test_') ||
      checkout.currency !== 'INR' ||
      !Number.isSafeInteger(checkout.amountInPaise) ||
      checkout.amountInPaise <= 0
    ) {
      throw new Error('Invalid checkout or Razorpay test configuration.');
    }

    await this.loadScript();

    const Razorpay = (window as RazorpayWindow).Razorpay;

    if (!Razorpay) {
      throw new Error('Razorpay unavailable.');
    }

    return new Promise<RazorpayCallback>((resolve, reject) => {

      const payment = new Razorpay({

        key: checkout.razorpayKeyId,
        amount: checkout.amountInPaise,
        currency: checkout.currency,
        name: 'DeskForge',
        order_id: checkout.razorpayOrderId,

        handler: response => resolve(response),

        modal: {
          confirm_close: true,
          ondismiss: () => reject(
            new Error('Payment window closed. Check payment status before retrying if charged.')
          )
        },

        theme: {
          color: '#D4552B'
        }

      });

      payment.open();

    });

  }

}