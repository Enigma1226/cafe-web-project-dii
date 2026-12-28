import type { MenuProduct } from "@/models/menuModel";
import type {
  Order,
  OrderStatus,
  OrderType,
  PaymentMethod,
  PaymentStatus,
} from "@/models/orderModel";

const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000/api"
).replace(/\/+$/, "");

const MENU_CATEGORIES = ["Kopi", "Non-Kopi", "Makanan"] as const;
const ORDER_TYPES = ["DINE_IN", "TAKEAWAY"] as const;
const PAYMENT_METHODS = ["QRIS", "CASH"] as const;
const PAYMENT_STATUSES = ["UNPAID", "PAID"] as const;
const ORDER_STATUSES = ["PENDING", "PREPARING", "COMPLETED"] as const;

type CreateOrderInput = {
  customerName: string;
  orderType: OrderType;
  tableId: string | null;
  paymentMethod: PaymentMethod;
  items: Array<{
    productId: string;
    variantSummary?: string;
    note?: string;
    quantity: number;
  }>;
};

type UpdateOrderInput = {
  paymentStatus?: PaymentStatus;
  status?: OrderStatus;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isOneOf<Values extends readonly string[]>(
  value: unknown,
  values: Values
): value is Values[number] {
  return typeof value === "string" && values.some((option) => option === value);
}

function apiErrorMessage(message: unknown, errors: unknown): string {
  const baseMessage =
    typeof message === "string" ? message : "Permintaan ke API gagal.";
  if (!isRecord(errors)) return baseMessage;

  const details = Object.entries(errors).flatMap(([field, value]) => {
    if (!Array.isArray(value)) return [];
    return value.filter((entry): entry is string => typeof entry === "string")
      .map((entry) => `${field}: ${entry}`);
  });

  return details.length > 0
    ? `${baseMessage} ${details.join(" ")}`
    : baseMessage;
}

async function requestApiData<T>(
  path: string,
  init?: RequestInit
): Promise<T> {
  const headers = new Headers(init?.headers);
  headers.set("Accept", "application/json");
  if (init?.body) headers.set("Content-Type", "application/json");

  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...init,
      headers,
      cache: "no-store",
    });
  } catch {
    throw new Error(
      `Tidak dapat menghubungi API di ${API_BASE_URL}. Pastikan backend aktif dan konfigurasi CORS mengizinkan frontend.`
    );
  }

  let body: unknown;
  try {
    body = await response.json();
  } catch {
    throw new Error(
      `API mengembalikan respons yang bukan JSON (HTTP ${response.status}).`
    );
  }

  if (!isRecord(body)) {
    throw new Error(`Format respons API tidak valid (HTTP ${response.status}).`);
  }

  if (!response.ok || body.success !== true) {
    throw new Error(
      `${apiErrorMessage(body.message, body.errors)} (HTTP ${response.status})`
    );
  }

  return body.data as T;
}

function mapProduct(value: unknown): MenuProduct {
  if (!isRecord(value)) {
    throw new Error("Data produk dari API tidak valid.");
  }

  const { id, name, category, price, variants, available } = value;
  if (
    typeof id !== "number" ||
    !Number.isSafeInteger(id) ||
    typeof name !== "string" ||
    !isOneOf(category, MENU_CATEGORIES) ||
    typeof price !== "number" ||
    !Number.isFinite(price) ||
    !Array.isArray(variants) ||
    !variants.every((variant) => typeof variant === "string") ||
    typeof available !== "boolean"
  ) {
    throw new Error("Data produk dari API tidak sesuai format yang didukung.");
  }

  return {
    id: String(id),
    name,
    category,
    price,
    description: "",
    available,
    variants:
      variants.length === 0
        ? []
        : [
            {
              name: "Varian",
              options: variants.map((label) => ({ label, priceDelta: 0 })),
            },
          ],
  };
}

function mapOrder(value: unknown): Order {
  if (!isRecord(value) || !Array.isArray(value.items)) {
    throw new Error("Data pesanan dari API tidak valid.");
  }

  const {
    id,
    orderNumber,
    customerName,
    orderType,
    tableId,
    paymentMethod,
    paymentStatus,
    status,
    createdAt,
    totalPrice,
    items,
  } = value;

  if (
    (typeof id !== "number" && typeof id !== "string") ||
    typeof orderNumber !== "string" ||
    typeof customerName !== "string" ||
    !isOneOf(orderType, ORDER_TYPES) ||
    (tableId !== null && typeof tableId !== "string") ||
    !isOneOf(paymentMethod, PAYMENT_METHODS) ||
    !isOneOf(paymentStatus, PAYMENT_STATUSES) ||
    !isOneOf(status, ORDER_STATUSES) ||
    typeof createdAt !== "string" ||
    typeof totalPrice !== "number" ||
    !Number.isFinite(totalPrice)
  ) {
    throw new Error("Data pesanan dari API tidak sesuai format yang didukung.");
  }

  return {
    id: String(id),
    orderNumber,
    customerName,
    orderType,
    tableId,
    paymentMethod,
    paymentStatus,
    status,
    createdAt,
    totalPrice,
    items: items.map((item) => {
      if (
        !isRecord(item) ||
        (item.productId !== null && typeof item.productId !== "number") ||
        typeof item.name !== "string" ||
        (item.variantSummary !== null &&
          typeof item.variantSummary !== "string") ||
        (item.note !== null && typeof item.note !== "string") ||
        typeof item.quantity !== "number" ||
        typeof item.price !== "number"
      ) {
        throw new Error("Item pesanan dari API tidak sesuai format.");
      }

      return {
        menuId:
          item.productId === null ? null : String(item.productId),
        name: item.name,
        variantSummary: item.variantSummary || undefined,
        note: item.note || undefined,
        quantity: item.quantity,
        price: item.price,
      };
    }),
  };
}

export async function getMenuProducts(): Promise<MenuProduct[]> {
  const data = await requestApiData<unknown[]>("/products");
  if (!Array.isArray(data)) {
    throw new Error("Daftar produk dari API tidak valid.");
  }
  return data.map(mapProduct);
}

export async function getOrders(): Promise<Order[]> {
  const data = await requestApiData<unknown[]>("/orders");
  if (!Array.isArray(data)) {
    throw new Error("Daftar pesanan dari API tidak valid.");
  }
  return data.map(mapOrder);
}

export async function createOrder(input: CreateOrderInput): Promise<Order> {
  const items = input.items.map((item) => {
    const productId = Number(item.productId);
    if (!Number.isSafeInteger(productId) || productId <= 0) {
      throw new Error("ID produk tidak valid. Muat ulang menu lalu coba lagi.");
    }
    return {
      productId,
      variantSummary: item.variantSummary || null,
      note: item.note || null,
      quantity: item.quantity,
    };
  });

  const data = await requestApiData<unknown>("/orders", {
    method: "POST",
    body: JSON.stringify({
      customerName: input.customerName,
      orderType: input.orderType,
      tableId: input.tableId,
      paymentMethod: input.paymentMethod,
      items,
    }),
  });

  return mapOrder(data);
}

export async function updateOrder(
  orderId: string,
  input: UpdateOrderInput
): Promise<Order> {
  const data = await requestApiData<unknown>(
    `/orders/${encodeURIComponent(orderId)}`,
    {
      method: "PATCH",
      body: JSON.stringify(input),
    }
  );

  return mapOrder(data);
}

export function getApiErrorMessage(error: unknown): string {
  return error instanceof Error
    ? error.message
    : "Terjadi kesalahan saat menghubungi API.";
}
