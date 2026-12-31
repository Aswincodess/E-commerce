import { Injectable, inject } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';

import {
  Observable,
  Subject,
  throwError,
  tap,
  catchError,
  finalize,
  shareReplay
} from 'rxjs';

import { AuthApiService } from './auth-api.service';
import { TokenService } from './token.service';
import { AuthResponse } from '../../models/auth.model';

@Injectable({
  providedIn: 'root'
})
export class RefreshTokenService {

  private readonly authApi = inject(AuthApiService);

  private readonly tokenService = inject(TokenService);

  private refreshRequest$: Observable<AuthResponse> | null = null;

  private readonly sessionExpiredSubject = new Subject<void>();

  readonly sessionExpired$ =
    this.sessionExpiredSubject.asObservable();

  // REFRESH ACCESS TOKEN
  refresh(): Observable<AuthResponse> {

    // Reuse an existing refresh request
    if (this.refreshRequest$) {

      return this.refreshRequest$;
    }

    this.refreshRequest$ = this.authApi.refresh().pipe(

      tap(response => {

        this.tokenService.saveTokens(response);
      }),

      catchError(error => {

        if (
          error instanceof HttpErrorResponse &&
          error.status === 401
        ) {

          this.tokenService.clearTokens();

          this.sessionExpiredSubject.next();
        }

        return throwError(() => error);
      }),

      finalize(() => {

        this.refreshRequest$ = null;
      }),

      shareReplay({
        bufferSize: 1,
        refCount: false
      })
    );

    return this.refreshRequest$;
  }
}