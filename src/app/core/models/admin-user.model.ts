export interface AdminUser {

  id: string;
  name: string;
  email: string;
  phone: string;
  isActive: boolean;
  isEmailVerified: boolean;
  profileImageUrl: string | null;
  createdAt: string;
  updatedAt: string | null;

}

export interface AdminUserQuery {

  search?: string;
  isActive?: boolean;
  pageNumber: number;
  pageSize: number;

}

export interface AdminUserPagedResponse {

  items: AdminUser[];
  totalCount: number;
  pageNumber: number;
  pageSize: number;
  totalPages: number;

}

export interface CustomerDashboard {

  totalCustomers: number;
  activeCustomers: number;
  blockedCustomers: number;
  verifiedCustomers: number;
  unverifiedCustomers: number;
  newCustomersToday: number;
  newCustomersThisMonth: number;

}