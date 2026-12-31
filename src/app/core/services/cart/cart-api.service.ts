import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { CartApiResponse } from '../../models/cart-api.model';

@Injectable({ providedIn: 'root' })
export class CartApiService {

  private http = inject(HttpClient);
  private apiUrl = environment.cartApiUrl;

  getCart() {
    return this.http.get<CartApiResponse>(this.apiUrl);
  }

  addItem(productId: string, quantity = 1) {
    return this.http.post(`${this.apiUrl}/items`, {
      productId,
      quantity
    });
  }

  updateQuantity(productId: string, quantity: number) {
    return this.http.put(
      `${this.apiUrl}/items/${encodeURIComponent(productId)}`,
      { quantity }
    );
  }

  removeItem(productId: string) {
    return this.http.delete(
      `${this.apiUrl}/items/${encodeURIComponent(productId)}`
    );
  }

  clearCart() {
    return this.http.delete(this.apiUrl);
  }
}
