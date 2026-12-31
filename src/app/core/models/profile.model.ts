export interface ProfileResponse {
  id: string;
  name: string;
  email: string;
  phone: string;
  profileImageUrl: string | null;
  isEmailVerified: boolean;
}

export interface UpdateProfileRequest {
  name: string;
  phone: string;
}

export interface AddressRequest {
  fullName: string;
  phone: string;
  addressLine: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
}

export interface AddressResponse extends AddressRequest {
  id: string;
  isDefault: boolean;
}

export interface CreateAddressRequest extends AddressRequest {
  isDefault: boolean;
}