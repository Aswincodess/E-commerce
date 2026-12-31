import {
  Injectable,
  inject
} from '@angular/core';

import {
  HttpClient,
  HttpParams
} from '@angular/common/http';

import { Observable } from 'rxjs';

import { environment } from '../../../environments/environment';

import {
  AdminUser,
  AdminUserQuery,
  AdminUserPagedResponse,
  CustomerDashboard
} from '../../models/admin-user.model';


@Injectable({
  providedIn: 'root'
})
export class AdminUserApiService {

  private readonly http = inject(HttpClient);

  private readonly baseUrl = new URL(
    '/user/api/admin/',
    environment.ordersApiUrl
  ).toString();

  private readonly apiUrl = `${this.baseUrl}users`;


  getCustomers(
    query: AdminUserQuery
  ): Observable<AdminUserPagedResponse> {

    let params = new HttpParams()

      .set('pageNumber', query.pageNumber)

      .set('pageSize', query.pageSize);

    if (query.search?.trim()) {

      params = params.set(
        'search',
        query.search.trim()
      );

    }

    if (query.isActive !== undefined) {

      params = params.set(
        'isActive',
        query.isActive
      );

    }

    return this.http.get<AdminUserPagedResponse>(
      this.apiUrl,
      { params }
    );

  }


  getCustomerById(
    id: string
  ): Observable<AdminUser> {

    return this.http.get<AdminUser>(
      `${this.apiUrl}/${encodeURIComponent(id)}`
    );

  }


  blockCustomer(id: string): Observable<void> {

    return this.http.patch<void>(
      `${this.apiUrl}/${encodeURIComponent(id)}/block`,
      null
    );

  }


  unblockCustomer(id: string): Observable<void> {

    return this.http.patch<void>(
      `${this.apiUrl}/${encodeURIComponent(id)}/unblock`,
      null
    );

  }


  getStatistics(): Observable<CustomerDashboard> {

    return this.http.get<CustomerDashboard>(
      `${this.baseUrl}dashboard/customers`
    );

  }

}