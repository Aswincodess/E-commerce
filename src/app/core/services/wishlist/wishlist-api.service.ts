import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';

import {
  WishlistApiResponse
} from '../../models/wishlist-api.model';

@Injectable({ providedIn: 'root' })
export class WishlistApiService {

  private http = inject(HttpClient);
  private apiUrl = environment.wishlistApiUrl;

  getWishlist() {
    return this.http.get<WishlistApiResponse>(this.apiUrl);
  }

  addItem(productId: string) {
    return this.http.post(`${this.apiUrl}/items`, {
      productId
    });
  }

  removeItem(productId: string) {
    return this.http.delete(
      `${this.apiUrl}/items/${encodeURIComponent(productId)}`
    );
  }

  clearWishlist() {
    return this.http.delete(this.apiUrl);
  }
}