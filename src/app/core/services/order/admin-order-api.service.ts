import { Injectable, inject } from '@angular/core';

import {
  HttpClient,
  HttpParams
} from '@angular/common/http';

import { environment } from '../../../environments/environment';

import {
  AdminOrderQuery,
  AdminOrderPage,
  AdminOrderDetail,
  OrderCancellation
} from '../../models/admin-order.model';


@Injectable({
  providedIn: 'root'
})
export class AdminOrderApiService {

  private readonly http = inject(HttpClient);

  private readonly root = new URL(
    '/order/api/admin/',
    environment.ordersApiUrl
  ).toString();

  private readonly url = `${this.root}orders`;


  getOrders(query: AdminOrderQuery) {

    let params = new HttpParams();

    for (const [key, value] of Object.entries(query)) {

      if (value !== undefined && value !== '') {

        params = params.set(key, String(value));

      }

    }

    return this.http.get<AdminOrderPage>(
      this.url,
      { params }
    );

  }


  getOrderById(id: string) {

    return this.http.get<AdminOrderDetail>(
      `${this.url}/${id}`
    );

  }


  updateStatus(id: string, status: string) {

    return this.http.patch<void>(
      `${this.url}/${id}/status`,
      { status }
    );

  }


  cancelOrder(id: string, reason: string) {

    return this.http.post<OrderCancellation>(
      `${this.url}/${id}/cancel`,
      { reason },
      { observe: 'response' }
    );

  }


  getCancellation(id: string) {

    return this.http.get<OrderCancellation | null>(
      `${this.url}/${id}/cancellation`
    );

  }


  getOrderStatistics() {

    return this.http.get<{ totalOrders: number }>(
      `${this.root}dashboard/orders`
    );

  }

}