import { Injectable } from '@angular/core';
import { AuthResponse } from '../../models/auth.model';

@Injectable({
  providedIn: 'root'
})
export class TokenService {

  private accessToken: string | null = null;

  private accessTokenExpiresAt: string | null = null;

  constructor() {
    // Remove tokens stored by the previous implementation
    sessionStorage.removeItem('deskforge_refresh_token');
    sessionStorage.removeItem('deskforge_refresh_expiry');
  }

  // SAVE ACCESS TOKEN
  saveTokens(response: AuthResponse): void {

    this.accessToken = response.token;

    this.accessTokenExpiresAt = response.expiresAt;
  }

  // GET ACCESS TOKEN
  getAccessToken(): string | null {

    return this.accessToken;
  }

  // CHECK ACCESS TOKEN EXPIRY
  isAccessTokenExpired(): boolean {

    if (!this.accessToken || !this.accessTokenExpiresAt) {
      return true;
    }

    const expiry = Date.parse(this.accessTokenExpiresAt);

    return !Number.isFinite(expiry) ||
      Date.now() >= expiry;
  }

  // CLEAR ACCESS TOKEN
  clearTokens(): void {

    this.accessToken = null;

    this.accessTokenExpiresAt = null;
  }
}