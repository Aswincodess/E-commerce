import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { environment } from '../../../environments/environment';

import {
  RegisterRequest,
  RegisterResponse,
  LoginRequest,
  AuthResponse,
  AuthUser,
  VerifyOtpRequest,
  ResendOtpRequest,
  MessageResponse
} from '../../models/auth.model';

@Injectable({
  providedIn: 'root'
})
export class AuthApiService {

  private readonly http = inject(HttpClient);

  private readonly apiUrl =
    `${environment.userApiUrl}/auth`;

  // REGISTER
  register(
    request: RegisterRequest
  ): Observable<RegisterResponse> {

    return this.http.post<RegisterResponse>(
      `${this.apiUrl}/register`,
      request
    );
  }

  // LOGIN
  login(
    request: LoginRequest
  ): Observable<AuthResponse> {

    return this.http.post<AuthResponse>(
      `${this.apiUrl}/login`,
      request,
      { withCredentials: true }
    );
  }

  // VERIFY OTP
  verifyOtp(
    request: VerifyOtpRequest
  ): Observable<MessageResponse> {

    return this.http.post<MessageResponse>(
      `${this.apiUrl}/verify-otp`,
      request
    );
  }

  // RESEND OTP
  resendOtp(
    request: ResendOtpRequest
  ): Observable<MessageResponse> {

    return this.http.post<MessageResponse>(
      `${this.apiUrl}/resend-otp`,
      request
    );
  }

  // GET CURRENT USER
  getCurrentUser(): Observable<AuthUser> {

    return this.http.get<AuthUser>(
      `${this.apiUrl}/me`
    );
  }

  // REFRESH TOKEN
  refresh(): Observable<AuthResponse> {

    return this.http.post<AuthResponse>(
      `${this.apiUrl}/refresh`,
      null,
      { withCredentials: true }
    );
  }

  // LOGOUT
  logout(): Observable<MessageResponse> {

    return this.http.post<MessageResponse>(
      `${this.apiUrl}/logout`,
      null,
      { withCredentials: true }
    );
  }
}