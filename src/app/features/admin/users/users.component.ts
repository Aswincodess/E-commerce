import {
  Component,
  DestroyRef,
  inject,
  signal,
  OnInit
} from '@angular/core';

import { FormsModule } from '@angular/forms';

import { DatePipe } from '@angular/common';

import { RouterLink } from '@angular/router';

import {
  takeUntilDestroyed
} from '@angular/core/rxjs-interop';

import { finalize } from 'rxjs';

import {
  AdminUser
} from '../../../core/models/admin-user.model';

import {
  AdminUserApiService
} from '../../../core/services/user/admin-user-api.service';

import {
  ToastService
} from '../../../core/services/toast/toast';


@Component({
  selector: 'app-users',
  standalone: true,

  imports: [
    FormsModule,
    RouterLink,
    DatePipe
  ],

  templateUrl: './users.component.html',

  styleUrl: './users.component.css'
})
export class UsersComponent implements OnInit {

  private readonly api = inject(AdminUserApiService);

  private readonly toast = inject(ToastService);

  private readonly destroyRef = inject(DestroyRef);


  users = signal<AdminUser[]>([]);

  loading = signal(false);

  changing = signal(false);

  error = signal('');

  currentPage = signal(1);

  totalPages = signal(0);

  totalCount = signal(0);

  private requestedPage = 1;

  readonly pageSize = 10;

  searchTerm = '';

  statusFilter = 'all';


  ngOnInit(): void {

    this.loadUsers(1);

  }


  loadUsers(page = 1): void {

    if (this.loading()) return;

    this.requestedPage = page;

    this.loading.set(true);

    this.error.set('');

    this.users.set([]);

    const active = this.statusFilter === 'all'
      ? undefined
      : this.statusFilter === 'active';

    this.api.getCustomers({

      search: this.searchTerm,

      isActive: active,

      pageNumber: page,

      pageSize: this.pageSize

    })
      .pipe(

        takeUntilDestroyed(this.destroyRef),

        finalize(() => this.loading.set(false))

      )
      .subscribe({

        next: result => {

          this.users.set(result.items);

          this.currentPage.set(result.pageNumber);

          this.totalPages.set(result.totalPages);

          this.totalCount.set(result.totalCount);

        },

        error: () => {

          this.error.set(
            'Unable to load customers.'
          );

        }

      });

  }


  applyFilters(): void {

    this.loadUsers(1);

  }


  retry(): void {

    this.loadUsers(this.requestedPage);

  }


  toggleStatus(user: AdminUser): void {

    if (this.changing() || this.loading()) return;

    const action = user.isActive ? 'block' : 'unblock';

    if (!window.confirm(
      `Are you sure you want to ${action} ${user.name}?`
    )) return;

    this.changing.set(true);

    const request$ = user.isActive

      ? this.api.blockCustomer(user.id)

      : this.api.unblockCustomer(user.id);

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

          this.loadUsers(1);

        },

        error: () => {

          this.toast.error(
            `Unable to ${action} customer.`
          );

        }

      });

  }

}