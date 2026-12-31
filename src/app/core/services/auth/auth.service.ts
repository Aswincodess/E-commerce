import {
  Injectable,
  inject,
  signal,
  computed
} from '@angular/core';

import { Router } from '@angular/router';

import { HttpErrorResponse } from '@angular/common/http';

import {
  Observable,
  catchError,
  finalize,
  of,
  tap
} from 'rxjs';

import { Store } from '@ngrx/store';

import {
  AuthUser,
  AuthResponse,
  RegisterRequest,
  RegisterResponse,
  MessageResponse
} from '../../models/auth.model';

import { AuthApiService } from './auth-api.service';

import { TokenService } from './token.service';

import {
  RefreshTokenService
} from './refresh-token.service';

import {
  resetCart,
  loadCart
} from '../../../store/carts/cart.actions';

import {
  resetWishlist,
  loadWishlist
} from '../../../store/wishlists/wishlists.actions';

@Injectable({
  providedIn: 'root'
})
export class Auth {

  private readonly authApi = inject(AuthApiService);

  private readonly tokenService = inject(TokenService);

  private readonly refreshService = inject(RefreshTokenService);

  private readonly store = inject(Store);

  private readonly router = inject(Router);

  // AUTHENTICATION STATE
  currentUser = signal<AuthUser | null>(null);

  isInitializing = signal(true);

  isLoggingOut = signal(false);

  logoutError = signal<string | null>(null);

  // COMPUTED AUTHENTICATION STATE
  isAuthenticated = computed(
    () => this.currentUser() !== null
  );

  isAdmin = computed(
    () => this.currentUser()?.role === 'Admin'
  );

  isCustomer = computed(
    () => this.currentUser()?.role === 'Customer'
  );

  constructor() {

    // Remove legacy JSON Server authentication data
    localStorage.removeItem('userId');

    // Handle expired or revoked refresh sessions
    this.refreshService.sessionExpired$.subscribe(() => {

      const wasAuthenticated = this.isAuthenticated();

      this.clearSession();

      if (wasAuthenticated && !this.isLoggingOut()) {

        this.router.navigate(['/login']);
      }
    });

    // Restore existing browser session
    this.restoreSession().subscribe();
  }

  // REGISTER
  register(
    request: RegisterRequest
  ): Observable<RegisterResponse> {

    return this.authApi.register(request);
  }

  // LOGIN
  login(
    email: string,
    password: string
  ): Observable<AuthResponse> {

    return this.authApi.login({
      email,
      password
    }).pipe(

      tap(response => {

        this.tokenService.saveTokens(response);

        this.setUser(response.user);
      })
    );
  }

  // VERIFY OTP
  verifyOtp(
    email: string,
    otp: string
  ): Observable<MessageResponse> {

    return this.authApi.verifyOtp({
      email,
      otp
    });
  }

  // RESEND OTP
  resendOtp(
    email: string
  ): Observable<MessageResponse> {

    return this.authApi.resendOtp({
      email
    });
  }

  // SET CURRENT USER
  setUser(user: AuthUser): void {

    this.currentUser.set(user);

    this.store.dispatch(resetCart());

    this.store.dispatch(resetWishlist());

    if (user.role === 'Customer') {

      this.store.dispatch(
        loadCart({
          userId: user.id
        })
      );

      this.store.dispatch(
        loadWishlist({
          userId: user.id
        })
      );
    }
  }

  // RESTORE SESSION
  restoreSession(): Observable<AuthResponse | null> {

    this.isInitializing.set(true);

    return this.refreshService.refresh().pipe(

      tap(response => {

        this.setUser(response.user);
      }),

      catchError(() => {

        this.clearSession();

        return of(null);
      }),

      finalize(() => {

        this.isInitializing.set(false);
      })
    );
  }

  // LOGOUT
  logout(): void {

    if (this.isLoggingOut()) {

      return;
    }

    this.isLoggingOut.set(true);

    this.logoutError.set(null);

    this.authApi.logout().pipe(

      finalize(() => {

        this.isLoggingOut.set(false);
      })

    ).subscribe({

      next: () => {

        this.finishLogout();
      },

      error: (error: HttpErrorResponse) => {

        this.logoutError.set(
          error.status === 0
            ? 'Unable to connect. Please retry logout.'
            : 'Logout could not be completed. Please try again.'
        );
      }
    });
  }

  // CLEAR AUTHENTICATION STATE
  clearSession(): void {

    this.tokenService.clearTokens();

    this.currentUser.set(null);

    this.store.dispatch(resetCart());

    this.store.dispatch(resetWishlist());
  }

  // COMPLETE LOGOUT
  private finishLogout(): void {

    this.clearSession();

    sessionStorage.removeItem(
      'pendingVerificationEmail'
    );

    this.router.navigate(['/login']);
  }
}