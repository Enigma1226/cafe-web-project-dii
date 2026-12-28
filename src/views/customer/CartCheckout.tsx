"use client";

import type { FormEvent } from "react";
import type {
  CartItem,
  OrderType,
  PaymentMethod,
} from "@/controllers/useCustomerOrder";
import { formatRupiah } from "@/lib/format";

type CartCheckoutProps = {
  isOpen: boolean;
  cart: CartItem[];
  totalPrice: number;
  orderType: OrderType;
  tableNumber: string;
  isTableReadOnly: boolean;
  customerName: string;
  paymentMethod: PaymentMethod;
  formError: string | null;
  isSubmitting: boolean;
  onClose: () => void;
  onOrderTypeChange: (type: OrderType) => void;
  onCustomerNameChange: (name: string) => void;
  onPaymentMethodChange: (method: PaymentMethod) => void;
  onUpdateQuantity: (cartKey: string, delta: number) => void;
  onSubmit: (e: FormEvent) => void;
};

export default function CartCheckout({
  isOpen,
  cart,
  totalPrice,
  orderType,
  tableNumber,
  isTableReadOnly,
  customerName,
  paymentMethod,
  formError,
  isSubmitting,
  onClose,
  onOrderTypeChange,
  onCustomerNameChange,
  onPaymentMethodChange,
  onUpdateQuantity,
  onSubmit,
}: CartCheckoutProps) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-40 flex items-end justify-center bg-black/50 sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-t-2xl bg-white p-5 shadow-xl sm:rounded-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-stone-100 pb-3">
          <div>
            <h3 className="font-bold text-stone-900">Keranjang & Checkout</h3>
            <p className="text-xs text-stone-500">
              {orderType === "DINE_IN"
                ? `Dine-In · ${tableNumber}`
                : "Takeaway (Bungkus)"}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-1 text-stone-400 hover:bg-stone-100 hover:text-stone-700"
            aria-label="Tutup keranjang"
          >
            ✕
          </button>
        </div>

        {cart.length === 0 ? (
          <p className="py-8 text-center text-sm text-stone-500">
            Keranjang masih kosong.
          </p>
        ) : (
          <form onSubmit={onSubmit} className="mt-4 space-y-4">
            <ul className="max-h-48 divide-y divide-stone-100 overflow-y-auto pr-1">
              {cart.map((item) => (
                <li
                  key={item.cartKey}
                  className="flex items-start justify-between gap-3 py-2.5"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-stone-900">
                      {item.name}
                    </p>
                    {item.variant && (
                      <p className="text-xs text-stone-500">{item.variant}</p>
                    )}
                    {item.notes && (
                      <p className="text-xs italic text-stone-400">
                        &ldquo;{item.notes}&rdquo;
                      </p>
                    )}
                    <p className="mt-0.5 text-xs font-medium text-stone-700">
                      {formatRupiah(item.unitPrice * item.quantity)}
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-1.5 rounded-lg border border-stone-200 p-0.5">
                    <button
                      type="button"
                      onClick={() => onUpdateQuantity(item.cartKey, -1)}
                      className="h-6 w-6 rounded text-xs font-bold hover:bg-stone-100"
                    >
                      −
                    </button>
                    <span className="w-5 text-center text-xs font-semibold">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => onUpdateQuantity(item.cartKey, 1)}
                      className="h-6 w-6 rounded text-xs font-bold hover:bg-stone-100"
                    >
                      +
                    </button>
                  </div>
                </li>
              ))}
            </ul>

            <div>
              <p className="mb-1.5 text-xs font-semibold text-stone-700">
                Tipe Pesanan
              </p>
              <div className="grid grid-cols-2 gap-2">
                {(
                  [
                    { id: "DINE_IN", label: "Dine-In (Di Meja)" },
                    { id: "TAKEAWAY", label: "Takeaway (Bungkus)" },
                  ] as const
                ).map((option) => {
                  const active = orderType === option.id;
                  return (
                    <button
                      key={option.id}
                      type="button"
                      onClick={() => onOrderTypeChange(option.id)}
                      className={`rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                        active
                          ? "border-stone-900 bg-stone-900 text-white"
                          : "border-stone-200 bg-white text-stone-700 hover:border-stone-400"
                      }`}
                    >
                      {option.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {orderType === "DINE_IN" && (
              <div>
                <label
                  htmlFor="table-number"
                  className="mb-1 block text-xs font-semibold text-stone-700"
                >
                  Nomor Meja (terkunci dari QR)
                </label>
                <input
                  id="table-number"
                  type="text"
                  value={tableNumber}
                  readOnly={isTableReadOnly}
                  className="w-full cursor-not-allowed rounded-lg border border-stone-200 bg-stone-100 px-3 py-2 text-sm text-stone-600 focus:outline-none"
                />
              </div>
            )}

            <div>
              <label
                htmlFor="customer-name"
                className="mb-1 block text-xs font-semibold text-stone-700"
              >
                Nama Pemesan *
              </label>
              <input
                id="customer-name"
                type="text"
                required
                value={customerName}
                onChange={(e) => onCustomerNameChange(e.target.value)}
                placeholder="Masukkan nama kamu"
                className="w-full rounded-lg border border-stone-200 px-3 py-2 text-sm focus:border-stone-900 focus:outline-none"
              />
            </div>

            <div>
              <p className="mb-1.5 text-xs font-semibold text-stone-700">
                Metode Pembayaran
              </p>
              <div className="grid grid-cols-2 gap-2">
                {(
                  [
                    { id: "QRIS", label: "QRIS" },
                    { id: "CASH", label: "Cash (Tunai)" },
                  ] as const
                ).map((method) => {
                  const active = paymentMethod === method.id;
                  return (
                    <button
                      key={method.id}
                      type="button"
                      onClick={() => onPaymentMethodChange(method.id)}
                      className={`rounded-xl border px-3 py-2.5 text-xs font-semibold transition ${
                        active
                          ? "border-stone-900 bg-stone-900 text-white"
                          : "border-stone-200 bg-white text-stone-700 hover:border-stone-400"
                      }`}
                    >
                      {method.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {paymentMethod === "QRIS" && (
              <div className="rounded-xl border border-dashed border-stone-300 bg-stone-50 p-4 text-center">
                <p className="text-xs font-semibold text-stone-800">
                  Simulasi QRIS Cafe
                </p>
                <div className="mx-auto my-2.5 flex h-28 w-28 items-center justify-center rounded-lg border border-stone-300 bg-white">
                  <span className="text-[11px] font-mono text-stone-400">
                    [ QR CODE ]
                  </span>
                </div>
                <p className="text-xs text-stone-500">
                  Scan untuk bayar {formatRupiah(totalPrice)}
                </p>
              </div>
            )}

            {formError && (
              <p className="rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700">
                {formError}
              </p>
            )}

            <div className="flex items-center justify-between border-t border-stone-100 pt-3">
              <div>
                <p className="text-xs text-stone-500">Total Pembayaran</p>
                <p className="text-base font-bold text-stone-900">
                  {formatRupiah(totalPrice)}
                </p>
              </div>
              <button
                type="submit"
                disabled={isSubmitting}
                className="rounded-xl bg-stone-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-stone-800"
              >
                {isSubmitting ? "Mengirim..." : "Kirim Pesanan"}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
