export type OrderType = "DINE_IN" | "TAKEAWAY";
export type PaymentMethod = "QRIS" | "CASH";
export type PaymentStatus = "UNPAID" | "PAID";
export type OrderStatus = "PENDING" | "PREPARING" | "COMPLETED";

export type OrderItem = {
  menuId: string | null;
  name: string;
  variantSummary?: string;
  note?: string;
  quantity: number;
  price: number;
};

export type Order = {
  id: string;
  orderNumber: string;
  customerName: string;
  orderType: OrderType;
  tableId: string | null;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  status: OrderStatus;
  createdAt: string;
  totalPrice: number;
  items: OrderItem[];
};
