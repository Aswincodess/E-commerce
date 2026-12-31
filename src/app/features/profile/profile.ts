import {
  Component,
  inject,
  signal,
  OnInit,
  DestroyRef
} from '@angular/core';

import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Store } from '@ngrx/store';
import { AsyncPipe } from '@angular/common';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { finalize } from 'rxjs';

import { Auth } from '../../core/services/auth/auth.service';

import {
  ProfileApiService
} from '../../core/services/user/profile-api.service';

import {
  AddressResponse,
  AddressRequest
} from '../../core/models/profile.model';

import {
  ToastService
} from '../../core/services/toast/toast';

import {
  selectCartCount
} from '../../store/carts/cart.selectors';

import {
  selectWishlistCount
} from '../../store/wishlists/wishlists.selectors';


@Component({
  selector: 'app-profile',
  standalone: true,

  imports: [
    FormsModule,
    RouterLink,
    AsyncPipe
  ],

  templateUrl: './profile.html',
  styleUrl: './profile.css'
})


export class ProfileComponent implements OnInit {

  private readonly auth = inject(Auth);

  private readonly profileApi = inject(ProfileApiService);

  private readonly router = inject(Router);

  private readonly store = inject(Store);

  private readonly toastService = inject(ToastService);

  private readonly destroyRef = inject(DestroyRef);


  user = this.auth.currentUser;

  cartCount$ = this.store.select(selectCartCount);

  wishlistCount$ = this.store.select(selectWishlistCount);


  isEditing = signal(false);

  loading = signal(false);

  isAddressEditing = signal(false);

  addressLoading = signal(false);

  addressLoadFailed = signal(false);


  savedAddress = signal<AddressResponse | null>(null);


  editName = '';

  editPhone = '';


  address: AddressRequest = {
    fullName: '',
    phone: '',
    addressLine: '',
    city: '',
    state: '',
    postalCode: '',
    country: 'India'
  };


  ngOnInit(): void {

    this.loadProfile();

    if (this.auth.isCustomer()) {
      this.loadAddresses();
    }

  }


  // LOAD PROFILE

  loadProfile(): void {

    this.profileApi.getProfile()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({

        next: profile => {

          this.auth.currentUser.update(user =>
            user && user.id === profile.id
              ? { ...user, ...profile }
              : user
          );

        },

        error: () => {

          this.toastService.error(
            'Unable to load profile.'
          );

        }

      });

  }


  // EDIT PROFILE

  startEditing(): void {

    const user = this.user();

    if (!user) return;

    this.editName = user.name;

    this.editPhone = user.phone;

    this.isEditing.set(true);

  }


  cancelEditing(): void {

    this.isEditing.set(false);

  }


  // UPDATE PROFILE

  saveProfile(): void {

    if (this.loading()) return;

    const name = this.editName.trim();

    const phone = this.editPhone.trim();

    if (!name || !/^[0-9]{10}$/.test(phone)) {

      this.toastService.error(
        'Enter a valid name and phone number.'
      );

      return;

    }

    this.loading.set(true);

    this.profileApi.updateProfile({
      name,
      phone
    })
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.loading.set(false))
      )
      .subscribe({

        next: updatedProfile => {

          this.auth.currentUser.update(user =>
            user && user.id === updatedProfile.id
              ? { ...user, ...updatedProfile }
              : user
          );

          this.isEditing.set(false);

          this.toastService.success(
            'Profile updated successfully.'
          );

        },

        error: error => {

          this.toastService.error(
            error.error?.detail ||
            error.error?.message ||
            'Failed to update profile.'
          );

        }

      });

  }


  // RETRIEVE SAVED ADDRESSES

  loadAddresses(): void {

    this.addressLoading.set(true);

    this.addressLoadFailed.set(false);

    this.profileApi.getAddresses()
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.addressLoading.set(false))
      )
      .subscribe({

        next: addresses => {

          const defaultAddress =
            addresses.find(x => x.isDefault)
            ?? addresses[0]
            ?? null;

          this.savedAddress.set(defaultAddress);

        },

        error: () => {

          this.addressLoadFailed.set(true);

          this.toastService.error(
            'Unable to retrieve addresses.'
          );

        }

      });

  }


  // EDIT DELIVERY ADDRESS

  startAddressEditing(): void {

    if (
      this.addressLoading() ||
      this.addressLoadFailed()
    ) return;

    const user = this.user();

    const existing = this.savedAddress();

    if (!user) return;

    this.address = {

      fullName: existing?.fullName ?? user.name,

      phone: existing?.phone ?? user.phone,

      addressLine: existing?.addressLine ?? '',

      city: existing?.city ?? '',

      state: existing?.state ?? '',

      postalCode: existing?.postalCode ?? '',

      country: existing?.country ?? 'India'

    };

    this.isAddressEditing.set(true);

  }


  // SAVE DELIVERY ADDRESS

  saveAddress(): void {

    if (
      this.loading() ||
      this.addressLoading() ||
      this.addressLoadFailed()
    ) return;

    const request: AddressRequest = {

      fullName: this.address.fullName.trim(),

      phone: this.address.phone.trim(),

      addressLine: this.address.addressLine.trim(),

      city: this.address.city.trim(),

      state: this.address.state.trim(),

      postalCode: this.address.postalCode.trim(),

      country: 'India'

    };


    if (
      !request.fullName ||
      !request.addressLine ||
      !request.city ||
      !request.state ||
      !/^[0-9]{10}$/.test(request.phone) ||
      !/^[1-9][0-9]{5}$/.test(request.postalCode)
    ) {

      this.toastService.error(
        'Please enter valid delivery details.'
      );

      return;

    }


    const existing = this.savedAddress();

    this.loading.set(true);


    const operation$ = existing

      ? this.profileApi.updateAddress(
        existing.id,
        request
      )

      : this.profileApi.createAddress({
        ...request,
        isDefault: true
      });


    operation$
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.loading.set(false))
      )
      .subscribe({

        next: saved => {

          this.savedAddress.set(saved);

          this.isAddressEditing.set(false);

          this.toastService.success(
            'Address saved successfully.'
          );

        },

        error: error => {

          this.toastService.error(
            error.error?.detail ||
            error.error?.message ||
            'Failed to save address.'
          );

        }

      });

  }


  cancelAddressEditing(): void {

    this.isAddressEditing.set(false);

  }


  goToOrders(): void {

    this.router.navigate(['/orders']);

  }


  goToWishlist(): void {

    this.router.navigate(['/wishlist']);

  }


  goToCart(): void {

    this.router.navigate(['/cart']);

  }

}