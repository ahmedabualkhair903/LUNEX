
import type { Product } from "./product";

export type PaymentMethod = "cash" | "card";

export type OrderStatus =
  | "pending"
  | "confirmed"
  | "shipped"
  | "delivered"
  | "cancelled";

export interface OrderItem {
  product: Product;
  quantity: number;
  selectedVariants: Record<string, string>;
}

export interface CustomerInfo {
  name: string;
  phone: string;
  email: string;
  city: string;
  address: string;
}

export interface Order {
  id: string;
  customer: CustomerInfo;
  items: OrderItem[];
  /** Monetary totals are stored in USD. */
  subtotal: number;
  shippingFeeUSD?: number;
  totalUSD?: number;
  paymentMethod: PaymentMethod;
  status: OrderStatus;
  stockReserved?: boolean;
  createdAt: string;
}
