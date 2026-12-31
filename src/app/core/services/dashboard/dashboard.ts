import { Injectable, inject } from '@angular/core';

import { HttpClient } from '@angular/common/http';

import {
  forkJoin,
  Observable,
  catchError,
  map,
  switchMap,
  of
} from 'rxjs';

import { environment } from '../../../environments/environment';

import {
  CustomerStatistics,
  ProductStatistics,
  OrderStatistics,
  RevenueStatistics,
  SalesResponse,
  BestSellingProduct,
  DashboardOrderPage,
  DashboardProduct,
  RevenuePeriod
} from '../../models/dashboard.model';


@Injectable({
  providedIn: 'root'
})
export class DashboardService {

  private readonly http = inject(HttpClient);

  private gateway(path: string): string {

    return new URL(
      path,
      environment.ordersApiUrl
    ).toString();

  }


  getCustomerStatistics() {

    return this.http.get<CustomerStatistics>(
      this.gateway('/user/api/admin/dashboard/customers')
    );

  }


  getProductStatistics() {

    return this.http.get<ProductStatistics>(
      this.gateway('/product/api/admin/dashboard/products')
    );

  }


  getOrderStatistics() {

    return this.http.get<OrderStatistics>(
      this.gateway('/order/api/admin/dashboard/orders')
    );

  }


  getRevenueStatistics() {

    return this.http.get<RevenueStatistics>(
      this.gateway('/order/api/admin/dashboard/revenue')
    );

  }


  getSales(period: RevenuePeriod): Observable<SalesResponse> {

    const groupBy = period === 'month'
      ? 'month'
      : 'day';

    return this.http.get<SalesResponse>(
      this.gateway('/order/api/admin/dashboard/sales'),
      {
        params: { groupBy }
      }
    );

  }


  getBestSellingProducts() {

    return this.http.get<BestSellingProduct[]>(
      this.gateway('/order/api/admin/dashboard/best-selling'),
      {
        params: { limit: 5 }
      }
    );

  }


  getRecentOrders() {

    return this.http.get<DashboardOrderPage>(
      this.gateway('/order/api/admin/orders'),
      {
        params: {
          pageNumber: 1,
          pageSize: 5
        }
      }
    );

  }


  private enrichBestSellingProducts() {

    return this.getBestSellingProducts().pipe(

      switchMap(items => {

        if (!items.length) {

          return of([]);

        }

        return forkJoin(

          items.map(item =>

            this.http.get<DashboardProduct>(
              this.gateway(
                `/product/api/admin/products/${item.productId}`
              )
            ).pipe(

              catchError(() => of(null)),

              map(product => ({

                product: {

                  id: item.productId,

                  name: item.productName,

                  category: product?.category ?? '',

                  imageUrl: product?.imageUrl ?? null

                },

                quantity: item.totalQuantitySold

              }))

            )

          )

        );

      })

    );

  }


  getDashboardData() {

    return forkJoin({

      customers: this.getCustomerStatistics(),

      products: this.getProductStatistics(),

      orders: this.getOrderStatistics(),

      revenue: this.getRevenueStatistics(),

      sales: this.getSales('day'),

      bestSelling: this.enrichBestSellingProducts(),

      recentOrders: this.getRecentOrders()

    });

  }


  resolveImageUrl(imageUrl: string | null): string | null {

    if (!imageUrl) return null;

    if (imageUrl.startsWith('/api/products/images/')) {

      return this.gateway(`/product${imageUrl}`);

    }

    if (imageUrl.startsWith('/product/')) {

      return this.gateway(imageUrl);

    }

    return imageUrl;

  }

}