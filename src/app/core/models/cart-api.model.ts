export interface CartApiItem {
  id: string;
  productId: string;
  name: string | null;
  imageUrl: string | null;
  unitPrice: number | null;
  quantity: number;
  availableStock: number | null;
  maxQuantity: number | null;
  subTotal: number | null;
  availabilityStatus: string;
}

export interface CartApiResponse {
  cartId: string | null;
  items: CartApiItem[];
  totalItems: number;
  totalQuantity: number;
  productDetailsUnavailable: boolean;
  totalAmount: number | null;
  canCheckout: boolean;
}