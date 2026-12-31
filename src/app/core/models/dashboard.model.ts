export type RevenuePeriod = 'day' | 'week' | 'month';

export interface CustomerStatistics {

  totalCustomers: number;
  activeCustomers: number;
  blockedCustomers: number;
  verifiedCustomers: number;
  unverifiedCustomers: number;

}

export interface LowStockProduct {

  productId: string;
  name: string;
  stock: number;
  price: number;

}

export interface ProductStatistics {

  totalProducts: number;
  activeProducts: number;
  deletedProducts: number;
  inactiveProducts: number;
  inStockProducts: number;
  lowStockProducts: number;
  outOfStockProducts: number;
  totalAvailableStock: number;

  lowStockItems: LowStockProduct[];

}

export interface OrderStatistics {

  totalOrders: number;

  pendingInventory: number;
  pendingPayment: number;

  confirmed: number;
  processing: number;
  shipped: number;
  delivered: number;

  cancellationPending: number;
  cancelled: number;

  paidOrders: number;

}

export interface RevenueStatistics {

  currency: string;

  grossRevenue: number;
  totalRefundedAmount: number;
  netRevenue: number;

  averageOrderValue: number;

  todayRevenue: number;
  monthlyRevenue: number;

}

export interface SalesPeriod {

  period: string;

  paidOrders: number;

  grossRevenue: number;
  refundedAmount: number;
  netRevenue: number;

}

export interface SalesResponse {

  currency: string;
  groupBy: string;
  fromDate: string;
  toDate: string;

  items: SalesPeriod[];

}

export interface BestSellingProduct {

  productId: string;
  productName: string;
  totalQuantitySold: number;
  totalOrders: number;
  totalRevenue: number;

}

export interface DashboardProduct {

  id: string;
  name: string;
  category: string;

  imageUrl: string | null;

}

export interface DashboardOrder {

  orderId: string;
  fullName: string;
  totalAmount: number;

  status: string;
  paymentStatus: string;

  createdAt: string;

}

export interface DashboardOrderPage {

  items: DashboardOrder[];

  totalCount: number;
  pageNumber: number;
  pageSize: number;

}