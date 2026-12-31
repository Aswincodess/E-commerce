export interface AdminOrder {

  orderId: string;
  userId: string;
  fullName: string;
  phone: string;
  totalAmount: number;
  currency: string;
  status: string;
  paymentStatus: string;
  totalItems: number;
  totalQuantity: number;
  createdAt: string;
  updatedAt: string | null;
  confirmedAt: string | null;

}

export interface AdminOrderItem {

  productId: string;
  productName: string;
  imageUrl: string | null;
  quantity: number;
  unitPrice: number;
  subTotal: number;

}

export interface AdminPayment {

  paymentId: string;
  razorpayOrderId: string | null;
  razorpayPaymentId: string | null;
  amount: number;
  currency: string;
  status: string;
  createdAt: string;
  paidAt: string | null;
  updatedAt: string | null;

}

export interface AdminOrderDetail extends AdminOrder {

  addressLine: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  items: AdminOrderItem[];
  payments: AdminPayment[];

}

export interface AdminOrderQuery {

  search?: string;
  status?: string;
  paymentStatus?: string;
  pageNumber: number;
  pageSize: number;

}

export interface AdminOrderPage {

  items: AdminOrder[];
  totalCount: number;
  pageNumber: number;
  pageSize: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;

}

export interface OrderCancellation {

  orderId: string;
  status: string;
  paymentStatus: string;
  refundStatus: string;
  razorpayRefundId: string | null;
  reason: string | null;
  refundAmount: number;
  cancellationRequestedAt: string | null;

}