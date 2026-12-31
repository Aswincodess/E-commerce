// CHECKOUT REQUEST

export interface CheckoutRequest {

  addressId: string;
  idempotencyKey: string;

}


// BUY NOW REQUEST

export interface BuyNowRequest
  extends CheckoutRequest {

  productId: string;
  quantity: number;

}


// CHECKOUT RESPONSE

export interface CheckoutResponse {

  orderId: string;
  totalAmount: number;
  amountInPaise: number;
  currency: string;
  razorpayOrderId: string;
  razorpayKeyId: string;
  status: string;

}


// VERIFY PAYMENT REQUEST

export interface VerifyPaymentRequest {

  orderId: string;
  razorpayOrderId: string;
  razorpayPaymentId: string;
  razorpaySignature: string;

}


// ORDER ITEM RESPONSE

export interface OrderItemResponse {

  productId: string;
  productName: string;
  imageUrl: string | null;
  quantity: number;
  unitPrice: number;
  subTotal: number;

}


// ORDER RESPONSE

export interface OrderResponse {

  orderId: string;
  totalAmount: number;
  currency: string;
  status: string;
  paymentStatus: string;
  createdAt: string;
  confirmedAt: string | null;

  fullName: string;
  phone: string;
  addressLine: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;

  items: OrderItemResponse[];

}