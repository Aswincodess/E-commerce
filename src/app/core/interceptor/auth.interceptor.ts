import { inject } from '@angular/core';

import {
  HttpInterceptorFn,
  HttpErrorResponse
} from '@angular/common/http';

import {
  catchError,
  switchMap,
  throwError
} from 'rxjs';

import { TokenService } from '../services/auth/token.service';

import {
  RefreshTokenService
} from '../services/auth/refresh-token.service';

import { environment } from '../../environments/environment';

export const authInterceptor: HttpInterceptorFn = (req, next) => {

  const tokenService = inject(TokenService);

  const refreshService = inject(RefreshTokenService);

  const gatewayUrl =
    environment.apiGatewayUrl.replace(/\/+$/, '');

  // Do not attach JWT to external APIs
  if (!req.url.startsWith(`${gatewayUrl}/`)) {

    return next(req);
  }

  const requestUrl = req.url.split('?')[0];

  // Authentication endpoints that do not require access JWT
  const publicAuthEndpoints = [
    'login',
    'register',
    'verify-otp',
    'resend-otp',
    'refresh',
    'logout'
  ];

  const isPublicAuthRequest = publicAuthEndpoints.some(
    endpoint =>
      requestUrl ===
      `${environment.userApiUrl}/auth/${endpoint}`
  );

  if (isPublicAuthRequest) {

    return next(req);
  }

  // Public product and category GET requests
  const isPublicProductRequest =
    req.method === 'GET' &&
    (
      requestUrl === `${environment.productApiUrl}/products` ||

      requestUrl.startsWith(
        `${environment.productApiUrl}/products/`
      ) ||

      requestUrl === `${environment.productApiUrl}/categories` ||

      requestUrl.startsWith(
        `${environment.productApiUrl}/categories/`
      )
    );

  if (isPublicProductRequest) {

    return next(req);
  }

  const accessToken = tokenService.getAccessToken();

  // Anonymous requests are handled by the backend
  if (!accessToken) {

    return next(req);
  }

  // Attach JWT to request
  const sendRequest = (token: string) => {

    return next(

      req.clone({

        setHeaders: {

          Authorization: `Bearer ${token}`
        }
      })
    );
  };

  // Refresh expired access token before sending request
  if (tokenService.isAccessTokenExpired()) {

    return refreshService.refresh().pipe(

      switchMap(response =>
        sendRequest(response.token)
      )
    );
  }

  // Send request with existing access token
  return sendRequest(accessToken).pipe(

    catchError(error => {

      // Refresh only for HTTP 401
      if (
        !(error instanceof HttpErrorResponse) ||
        error.status !== 401
      ) {

        return throwError(() => error);
      }

      const latestToken = tokenService.getAccessToken();

      // Another request may have already refreshed the token
      if (
        latestToken &&
        latestToken !== accessToken &&
        !tokenService.isAccessTokenExpired()
      ) {

        return sendRequest(latestToken);
      }

      // Session may have been cleared during logout
      if (!latestToken) {

        return throwError(() => error);
      }

      // Refresh and retry original request once
      return refreshService.refresh().pipe(

        switchMap(response =>
          sendRequest(response.token)
        )
      );
    })
  );
};