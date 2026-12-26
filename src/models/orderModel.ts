export type OrderType = "DINE_IN" | "TAKEAWAY";
export type PaymentMethod = "QRIS" | "CASH";
export type PaymentStatus = "UNPAID" | "PAID";
export type OrderStatus = "PENDING" | "PREPARING" | "COMPLETED";

export const ORDERS_STORAGE_KEY = "idi_cafe_orders";

export type OrderItem = {
  menuId: string;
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

/** Ambil semua pesanan dari localStorage (kosong jika belum ada / SSR). */
export function getStoredOrders(): Order[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(ORDERS_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as Order[]) : [];
  } catch {
    return [];
  }
}

/** Simpan seluruh daftar pesanan ke localStorage. */
export function saveAllOrders(orders: Order[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(orders));
  } catch {
    // Abaikan error storage (mis. private mode / kuota penuh)
  }
}

/** Tambahkan pesanan baru dari pelanggan dan beri sinyal ke tab kasir. */
export function addStoredOrder(newOrder: Order): void {
  const current = getStoredOrders();
  saveAllOrders([newOrder, ...current]);
  window.dispatchEvent(new Event("storage"));
}
