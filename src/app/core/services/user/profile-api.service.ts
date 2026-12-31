import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import {
  ProfileResponse,
  UpdateProfileRequest,
  AddressResponse,
  AddressRequest,
  CreateAddressRequest
} from '../../models/profile.model';

import { MessageResponse } from '../../models/auth.model';

@Injectable({
  providedIn: 'root'
})
export class ProfileApiService {

  private readonly http = inject(HttpClient);

  private readonly baseUrl =
    'http://localhost:5000/user/api';


  // GET PROFILE

  getProfile(): Observable<ProfileResponse> {

    return this.http.get<ProfileResponse>(
      `${this.baseUrl}/profile`
    );

  }


  // UPDATE PROFILE

  updateProfile(
    request: UpdateProfileRequest
  ): Observable<ProfileResponse> {

    return this.http.put<ProfileResponse>(
      `${this.baseUrl}/profile`,
      request
    );

  }


  // CHANGE PASSWORD

  changePassword(request: {
    currentPassword: string;
    newPassword: string;
    confirmPassword: string;
  }): Observable<MessageResponse> {

    return this.http.put<MessageResponse>(
      `${this.baseUrl}/profile/change-password`,
      request
    );

  }


  // GET ALL ADDRESSES

  getAddresses(): Observable<AddressResponse[]> {

    return this.http.get<AddressResponse[]>(
      `${this.baseUrl}/address`
    );

  }


  // CREATE ADDRESS

  createAddress(
    request: CreateAddressRequest
  ): Observable<AddressResponse> {

    return this.http.post<AddressResponse>(
      `${this.baseUrl}/address`,
      request
    );

  }


  // UPDATE ADDRESS

  updateAddress(
    id: string,
    request: AddressRequest
  ): Observable<AddressResponse> {

    return this.http.put<AddressResponse>(
      `${this.baseUrl}/address/${id}`,
      request
    );

  }


  // DELETE ADDRESS

  deleteAddress(id: string): Observable<void> {

    return this.http.delete<void>(
      `${this.baseUrl}/address/${id}`
    );

  }


  // SET DEFAULT ADDRESS

  setDefaultAddress(
    id: string
  ): Observable<MessageResponse> {

    return this.http.patch<MessageResponse>(
      `${this.baseUrl}/address/${id}/default`,
      null
    );

  }

}