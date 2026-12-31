import { Injectable, inject } from '@angular/core';

import {
  HttpClient,
  HttpParams
} from '@angular/common/http';

import { environment } from '../../../environments/environment';

import {
  CheckoutRequest,
  CheckoutResponse,
  BuyNowRequest,
  VerifyPaymentRequest,
  OrderResponse
} from '../../models/order-api.model';


@Injectable({
  providedIn: 'root'
})
export class OrderApiService {

  private readonly http = inject(HttpClient);

  private readonly apiUrl = environment.ordersApiUrl;


  // CART CHECKOUT

  checkout(request: CheckoutRequest) {

    return this.http.post<CheckoutResponse>(
      `${this.apiUrl}/checkout`,
      request
    );

  }


  // BUY NOW

  buyNow(request: BuyNowRequest) {

    return this.http.post<CheckoutResponse>(
      `${this.apiUrl}/buy-now`,
      request
    );

  }


  // VERIFY PAYMENT

  verifyPayment(request: VerifyPaymentRequest) {

    return this.http.post<OrderResponse>(
      `${this.apiUrl}/verify-payment`,
      request
    );

  }


  // GET ORDER HISTORY

  getOrders(pageNumber = 1, pageSize = 10) {

    const params = new HttpParams()
      .set('pageNumber', pageNumber)
      .set('pageSize', pageSize);

    return this.http.get<OrderResponse[]>(
      this.apiUrl,
      { params }
    );

  }


  // GET ORDER DETAILS

  getOrderById(orderId: string) {

    return this.http.get<OrderResponse>(
      `${this.apiUrl}/${encodeURIComponent(orderId)}`
    );

  }

}
