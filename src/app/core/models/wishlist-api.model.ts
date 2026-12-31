export interface WishlistApiItem {
  productId: string;
  name: string;
  price: number;
  imageUrl: string | null;
  brand: string;
  rating: number;
  stock: number;
  addedAt: string;
  isAvailable: boolean;
}

export interface WishlistApiResponse {
  items: WishlistApiItem[];
  totalItems: number;
}