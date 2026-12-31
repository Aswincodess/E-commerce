import {
  Component,
  DestroyRef,
  inject,
  signal,
  OnInit
} from '@angular/core';

import {
  ActivatedRoute,
  RouterLink
} from '@angular/router';

import { DatePipe } from '@angular/common';

import {
  takeUntilDestroyed
} from '@angular/core/rxjs-interop';

import { finalize } from 'rxjs';

import {
  AdminUser
} from '../../../../core/models/admin-user.model';

import {
  AdminUserApiService
} from '../../../../core/services/user/admin-user-api.service';

import {
  ToastService
} from '../../../../core/services/toast/toast';


@Component({
  selector: 'app-user-details',
  standalone: true,

  imports: [
    RouterLink,
    DatePipe
  ],

  templateUrl: './user-details.html',

  styleUrl: './user-details.css'
})
export class UserDetailsComponent implements OnInit {

  private readonly api = inject(AdminUserApiService);

  private readonly route = inject(ActivatedRoute);

  private readonly toast = inject(ToastService);

  private readonly destroyRef = inject(DestroyRef);

  user = signal<AdminUser | null>(null);

  loading = signal(false);

  changing = signal(false);

  error = signal('');


  ngOnInit(): void {

    this.loadUser();

  }


  loadUser(): void {

    const id = this.route.snapshot.paramMap.get('id');

    this.error.set('');

    this.user.set(null);

    if (!id) {

      this.error.set('Customer ID is missing.');

      return;

    }

    this.loading.set(true);

    this.api.getCustomerById(id)
      .pipe(

        takeUntilDestroyed(this.destroyRef),

        finalize(() => this.loading.set(false))

      )
      .subscribe({

        next: customer => {

          this.user.set(customer);

        },

        error: () => {

          this.error.set(
            'Unable to retrieve customer details.'
          );

        }

      });

  }


  toggleStatus(customer: AdminUser): void {

    if (this.changing() || this.loading()) return;

    const action = customer.isActive
      ? 'block'
      : 'unblock';

    if (!window.confirm(
      `Are you sure you want to ${action} this customer?`
    )) return;

    this.changing.set(true);

    const request$ = customer.isActive

      ? this.api.blockCustomer(customer.id)

      : this.api.unblockCustomer(customer.id);

    request$
      .pipe(

        takeUntilDestroyed(this.destroyRef),

        finalize(() => this.changing.set(false))

      )
      .subscribe({

        next: () => {

          this.toast.success(
            `Customer ${action}ed successfully.`
          );

          this.loadUser();

        },

        error: () => {

          this.toast.error(
            'Unable to update customer status.'
          );

        }

      });

  }

}