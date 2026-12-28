"use client";

import { useEffect, useState } from "react";
import {
  getApiErrorMessage,
  getOrders,
  updateOrder,
} from "@/lib/cafeApi";
import {
  type Order,
  type OrderStatus,
} from "@/models/orderModel";
import { formatRupiah } from "@/lib/format";

type FilterStatus = "ALL" | OrderStatus;

const FILTER_TABS: Array<{ key: FilterStatus; label: string }> = [
  { key: "ALL", label: "Semua Pesanan" },
  { key: "PENDING", label: "Menunggu" },
  { key: "PREPARING", label: "Sedang Dibuat" },
  { key: "COMPLETED", label: "Selesai" },
];

function formatCreatedAt(iso: string) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

export default function CashierDashboard() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [filterStatus, setFilterStatus] = useState<FilterStatus>("ALL");
  const [receiptOrder, setReceiptOrder] = useState<Order | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [updatingOrderId, setUpdatingOrderId] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    let timeoutId: number;

    const loadOrders = async () => {
      try {
        const latestOrders = await getOrders();
        if (!cancelled) {
          setOrders(latestOrders);
          setLoadError(null);
        }
      } catch (error) {
        if (!cancelled) setLoadError(getApiErrorMessage(error));
      } finally {
        if (!cancelled) {
          setIsLoading(false);
          timeoutId = window.setTimeout(() => void loadOrders(), 5000);
        }
      }
    };

    void loadOrders();
    return () => {
      cancelled = true;
      window.clearTimeout(timeoutId);
    };
  }, []);

  const updateOrderOnServer = async (
    orderId: string,
    updates: { paymentStatus?: "PAID"; status?: OrderStatus }
  ) => {
    setActionError(null);
    setUpdatingOrderId(orderId);
    try {
      const updatedOrder = await updateOrder(orderId, updates);
      setOrders((currentOrders) =>
        currentOrders.map((order) =>
          order.id === updatedOrder.id ? updatedOrder : order
        )
      );
    } catch (error) {
      setActionError(getApiErrorMessage(error));
    } finally {
      setUpdatingOrderId(null);
    }
  };

  const markAsPaid = (orderId: string) => {
    void updateOrderOnServer(orderId, { paymentStatus: "PAID" });
  };

  const updateOrderStatus = (orderId: string, newStatus: OrderStatus) => {
    void updateOrderOnServer(orderId, { status: newStatus });
  };

  const handlePrint = (order: Order) => {
    setReceiptOrder(order);
    setTimeout(() => {
      window.print();
    }, 200);
  };

  const filteredOrders =
    filterStatus === "ALL"
      ? orders
      : orders.filter((o) => o.status === filterStatus);

  return (
    <div className="mx-auto max-w-6xl p-6">
      <div className="space-y-6 print:hidden">
        <div className="flex flex-wrap gap-2 border-b pb-4">
          {FILTER_TABS.map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setFilterStatus(tab.key)}
              className={`rounded-lg px-4 py-2 text-sm font-semibold ${
                filterStatus === tab.key
                  ? "bg-zinc-900 text-white"
                  : "border bg-white text-gray-700 hover:bg-gray-50"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {loadError && (
          <p
            role="alert"
            className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800"
          >
            Gagal memuat pesanan dari API: {loadError}
          </p>
        )}
        {actionError && (
          <p
            role="alert"
            className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800"
          >
            Gagal memperbarui pesanan: {actionError}
          </p>
        )}

        {isLoading ? (
          <p className="py-12 text-center text-gray-500">
            Memuat pesanan...
          </p>
        ) : filteredOrders.length === 0 ? (
          loadError && orders.length === 0 ? null : (
          <div className="rounded-xl border border-dashed bg-white py-12 text-center text-gray-500">
            Belum ada pesanan masuk. Silakan coba pesan dari halaman menu
            pelanggan.
          </div>
          )
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {filteredOrders.map((order) => (
              <div
                key={order.id}
                className="flex flex-col justify-between space-y-4 rounded-xl border bg-white p-4 shadow-sm"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between border-b pb-2">
                    <div>
                      <span className="text-xs font-bold text-gray-400">
                        {order.orderNumber} • {formatCreatedAt(order.createdAt)}
                      </span>
                      <h3 className="text-lg font-bold text-gray-900">
                        {order.customerName}
                      </h3>
                    </div>
                    <span
                      className={`rounded px-2.5 py-1 text-xs font-bold uppercase ${
                        order.orderType === "DINE_IN"
                          ? "bg-amber-100 text-amber-900"
                          : "bg-purple-100 text-purple-900"
                      }`}
                    >
                      {order.orderType === "DINE_IN"
                        ? order.tableId ?? "-"
                        : "BUNGKUS"}
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-gray-600">
                      Metode: {order.paymentMethod}
                    </span>
                    <span
                      className={`rounded px-2 py-0.5 font-bold ${
                        order.paymentStatus === "PAID"
                          ? "bg-green-100 text-green-800"
                          : "bg-red-100 text-red-800"
                      }`}
                    >
                      {order.paymentStatus === "PAID"
                        ? "LUNAS"
                        : "BELUM BAYAR"}
                    </span>
                  </div>

                  <div className="space-y-2 pt-1">
                    {order.items.map((item, idx) => (
                      <div
                        key={`${item.menuId}-${idx}`}
                        className="rounded bg-gray-50 p-2 text-sm"
                      >
                        <div className="flex justify-between gap-2 font-semibold">
                          <span>
                            {item.quantity}x {item.name}
                            {item.variantSummary
                              ? ` (${item.variantSummary})`
                              : ""}
                          </span>
                          <span className="shrink-0">
                            {formatRupiah(item.price * item.quantity)}
                          </span>
                        </div>
                        {item.note && (
                          <p className="mt-0.5 text-xs text-red-600">
                            Catatan: {item.note}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                <div className="space-y-2 border-t pt-3">
                  <div className="flex justify-between text-base font-bold">
                    <span>Total</span>
                    <span>{formatRupiah(order.totalPrice)}</span>
                  </div>

                  {order.paymentStatus === "UNPAID" && (
                    <button
                      type="button"
                      onClick={() => markAsPaid(order.id)}
                      disabled={updatingOrderId !== null}
                      className="w-full rounded-lg bg-green-600 py-2 text-xs font-bold text-white hover:bg-green-700"
                    >
                      {updatingOrderId === order.id
                        ? "Memperbarui..."
                        : "Terima Pembayaran (Lunas)"}
                    </button>
                  )}

                  <div className="flex gap-2">
                    {order.status === "PENDING" && (
                      <button
                        type="button"
                        onClick={() => updateOrderStatus(order.id, "PREPARING")}
                        disabled={updatingOrderId !== null}
                        className="flex-1 rounded-lg bg-blue-600 py-2 text-xs font-semibold text-white"
                      >
                        Proses Pesanan
                      </button>
                    )}
                    {order.status === "PREPARING" && (
                      <button
                        type="button"
                        onClick={() => updateOrderStatus(order.id, "COMPLETED")}
                        disabled={updatingOrderId !== null}
                        className="flex-1 rounded-lg bg-zinc-900 py-2 text-xs font-semibold text-white"
                      >
                        Tandai Selesai
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => handlePrint(order)}
                      className="rounded-lg border border-gray-300 px-3 py-2 text-xs font-semibold hover:bg-gray-100"
                    >
                      Cetak Struk
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {receiptOrder && (
        <div
          id="receipt-print"
          className="mx-auto hidden w-[58mm] space-y-2 font-mono text-xs text-black print:block"
        >
          <div className="border-b border-dashed border-black pb-2 text-center">
            <h2 className="text-sm font-bold">Rongawi Cafe</h2>
            <p>Jl. Contoh No. 123</p>
          </div>

          <div className="space-y-0.5 border-b border-dashed border-black pb-2">
            <p>No: {receiptOrder.orderNumber}</p>
            <p>Pemesan: {receiptOrder.customerName}</p>
            <p>
              Tipe:{" "}
              {receiptOrder.orderType === "DINE_IN"
                ? `Dine-In (${receiptOrder.tableId ?? "-"})`
                : "Bungkus / Takeaway"}
            </p>
            <p>
              Bayar: {receiptOrder.paymentMethod} ({receiptOrder.paymentStatus})
            </p>
          </div>

          <div className="space-y-1 border-b border-dashed border-black pb-2">
            {receiptOrder.items.map((item, i) => (
              <div key={`${item.menuId}-${i}`}>
                <p>
                  {item.name}
                  {item.variantSummary ? ` (${item.variantSummary})` : ""}
                </p>
                <div className="flex justify-between">
                  <span>
                    {item.quantity} x {item.price.toLocaleString("id-ID")}
                  </span>
                  <span>
                    {(item.quantity * item.price).toLocaleString("id-ID")}
                  </span>
                </div>
                {item.note && <p className="text-[10px]">* {item.note}</p>}
              </div>
            ))}
          </div>

          <div className="flex justify-between text-sm font-bold">
            <span>TOTAL</span>
            <span>{formatRupiah(receiptOrder.totalPrice)}</span>
          </div>

          <div className="pt-2 text-center">
            <p>Terima Kasih!</p>
          </div>
        </div>
      )}
    </div>
  );
}
