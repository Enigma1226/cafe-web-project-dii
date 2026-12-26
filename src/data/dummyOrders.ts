// Re-export dari model tunggal agar tidak ada duplikasi tipe data
export {
  ORDERS_STORAGE_KEY,
  type Order,
  type OrderItem,
  type OrderStatus,
  type OrderType,
  type PaymentMethod,
  type PaymentStatus,
} from "@/models/orderModel";

import type { Order } from "@/models/orderModel";

export const DUMMY_ORDERS: Order[] = [];
export const dummyOrders = DUMMY_ORDERS;
