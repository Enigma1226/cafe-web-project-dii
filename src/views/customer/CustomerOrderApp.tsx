"use client";

import type { MenuProduct } from "@/models/menuModel";
import {
  CATEGORY_FILTERS,
  useCustomerOrder,
} from "@/controllers/useCustomerOrder";
import { formatRupiah } from "@/lib/format";
import VariantModal from "./VariantModal";
import CartCheckout from "./CartCheckout";

type CustomerOrderAppProps = {
  products: MenuProduct[];
  defaultTableId: string;
};

export default function CustomerOrderApp({
  products,
  defaultTableId,
}: CustomerOrderAppProps) {
  const order = useCustomerOrder(products, defaultTableId);

  return (
    <div className="pb-28">
      <header className="sticky top-0 z-20 border-b border-stone-200 bg-white/95 px-4 pt-4 pb-3 backdrop-blur">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold tracking-tight text-stone-900">
              IDI Cafe
            </h1>
            <p className="text-xs text-stone-500">
              Pesan langsung dari HP kamu
            </p>
          </div>
          <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-900">
            {defaultTableId}
          </span>
        </div>

        <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
          {CATEGORY_FILTERS.map((category) => {
            const active = order.activeCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => order.setActiveCategory(category)}
                className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                  active
                    ? "bg-stone-900 text-white"
                    : "bg-stone-100 text-stone-700 hover:bg-stone-200"
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>
      </header>

      {order.orderSuccess && (
        <div className="mx-4 mt-4 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-emerald-900">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-sm font-bold">Pesanan Berhasil Dikirim!</p>
              <p className="mt-1 text-xs text-emerald-800">
                {order.orderSuccess.orderNumber} &middot;{" "}
                {order.orderSuccess.orderType === "DINE_IN"
                  ? `Dine-In (${order.orderSuccess.tableId})`
                  : "Takeaway"}
              </p>
              <p className="mt-0.5 text-xs text-emerald-800">
                {order.orderSuccess.customerName} &middot;{" "}
                {order.orderSuccess.paymentMethod} &middot;{" "}
                {formatRupiah(order.orderSuccess.totalPrice)}
              </p>
            </div>
            <button
              type="button"
              onClick={order.dismissSuccess}
              className="text-xs font-medium text-emerald-700 hover:underline"
            >
              Tutup
            </button>
          </div>
        </div>
      )}

      <section className="space-y-3 p-4">
        {order.filteredProducts.map((product) => (
          <article
            key={product.id}
            className="flex gap-3 rounded-xl border border-stone-200 bg-white p-3 shadow-xs"
          >
            <div
              className="h-20 w-20 shrink-0 animate-pulse rounded-lg bg-stone-200"
              aria-hidden="true"
            />
            <div className="flex min-w-0 flex-1 flex-col justify-between">
              <div>
                <div className="flex items-start justify-between gap-2">
                  <h2 className="truncate text-sm font-semibold text-stone-900">
                    {product.name}
                  </h2>
                  <span className="shrink-0 rounded bg-stone-100 px-1.5 py-0.5 text-[10px] font-medium text-stone-600">
                    {product.category}
                  </span>
                </div>
                <p className="mt-0.5 line-clamp-2 text-xs text-stone-500">
                  {product.description}
                </p>
              </div>
              <div className="mt-2 flex items-center justify-between">
                <span className="text-sm font-bold text-stone-900">
                  {formatRupiah(product.price)}
                </span>
                <button
                  type="button"
                  disabled={!product.available}
                  onClick={() => order.openProductModal(product)}
                  className="rounded-lg bg-stone-900 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-stone-700 disabled:opacity-40"
                >
                  Pilih
                </button>
              </div>
            </div>
          </article>
        ))}
      </section>

      {order.totalItems > 0 && (
        <div className="fixed inset-x-0 bottom-0 z-30 mx-auto max-w-md p-4">
          <button
            type="button"
            onClick={() => order.setIsCartOpen(true)}
            className="flex w-full items-center justify-between rounded-2xl bg-stone-900 px-4 py-3.5 text-white shadow-lg transition hover:bg-stone-800"
          >
            <div className="flex items-center gap-2.5">
              <span className="flex h-6 min-w-6 items-center justify-center rounded-full bg-amber-400 px-1.5 text-xs font-bold text-stone-900">
                {order.totalItems}
              </span>
              <span className="text-sm font-semibold">Lihat Keranjang</span>
            </div>
            <span className="text-sm font-bold">
              {formatRupiah(order.totalPrice)}
            </span>
          </button>
        </div>
      )}

      <VariantModal
        key={order.selectedProduct?.id}
        product={order.selectedProduct}
        onClose={order.closeProductModal}
        onConfirm={order.addToCart}
      />

      <CartCheckout
        isOpen={order.isCartOpen}
        cart={order.cart}
        totalPrice={order.totalPrice}
        orderType={order.orderType}
        tableNumber={order.tableNumber}
        isTableReadOnly={order.isTableReadOnly}
        customerName={order.customerName}
        paymentMethod={order.paymentMethod}
        formError={order.formError}
        onClose={() => order.setIsCartOpen(false)}
        onOrderTypeChange={order.setOrderType}
        onCustomerNameChange={order.setCustomerName}
        onPaymentMethodChange={order.setPaymentMethod}
        onUpdateQuantity={order.updateQuantity}
        onSubmit={order.submitOrder}
      />
    </div>
  );
}
