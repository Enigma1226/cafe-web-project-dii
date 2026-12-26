"use client";

import { useEffect, useMemo, useState } from "react";
import type { MenuProduct } from "@/models/menuModel";
import type { AddToCartPayload } from "@/controllers/useCustomerOrder";
import { formatRupiah } from "@/lib/format";

type VariantModalProps = {
  product: MenuProduct | null;
  onClose: () => void;
  onConfirm: (payload: AddToCartPayload) => void;
};

export default function VariantModal({
  product,
  onClose,
  onConfirm,
}: VariantModalProps) {
  const [selectedOptions, setSelectedOptions] = useState<
    Record<string, string>
  >({});
  const [notes, setNotes] = useState("");
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    if (!product) return;
    const defaults: Record<string, string> = {};
    for (const group of product.variants ?? []) {
      if (group.options.length > 0) {
        defaults[group.name] = group.options[0].label;
      }
    }
    setSelectedOptions(defaults);
    setNotes("");
    setQuantity(1);
  }, [product]);

  const priceDelta = useMemo(() => {
    if (!product) return 0;
    return (product.variants ?? []).reduce((sum, group) => {
      const match = group.options.find(
        (opt) => opt.label === selectedOptions[group.name]
      );
      return sum + (match?.priceDelta ?? 0);
    }, 0);
  }, [product, selectedOptions]);

  if (!product) return null;

  const variantLabel = Object.values(selectedOptions).join(", ");
  const unitPrice = product.price + priceDelta;

  const handleConfirm = () => {
    onConfirm({
      product,
      variant: variantLabel,
      priceDelta,
      quantity,
      notes,
    });
  };

  return (
    <div
      className="fixed inset-0 z-40 flex items-end justify-center bg-black/50 sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-t-2xl bg-white p-5 shadow-xl sm:rounded-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 border-b border-stone-100 pb-3">
          <div className="flex items-center gap-3">
            <div
              className="h-12 w-12 shrink-0 animate-pulse rounded-lg bg-stone-200"
              aria-hidden="true"
            />
            <div>
              <h3 className="font-bold text-stone-900">{product.name}</h3>
              <p className="text-xs text-stone-500">
                {formatRupiah(product.price)}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-1 text-stone-400 hover:bg-stone-100 hover:text-stone-700"
            aria-label="Tutup"
          >
            ✕
          </button>
        </div>

        <div className="mt-4 max-h-[50vh] space-y-4 overflow-y-auto pr-1">
          {(product.variants ?? []).map((group) => (
            <div key={group.name}>
              <p className="mb-2 text-xs font-semibold text-stone-700">
                {group.name}
              </p>
              <div className="flex flex-wrap gap-2">
                {group.options.map((opt) => {
                  const active = selectedOptions[group.name] === opt.label;
                  return (
                    <button
                      key={opt.label}
                      type="button"
                      onClick={() =>
                        setSelectedOptions((prev) => ({
                          ...prev,
                          [group.name]: opt.label,
                        }))
                      }
                      className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
                        active
                          ? "border-stone-900 bg-stone-900 text-white"
                          : "border-stone-200 bg-white text-stone-700 hover:border-stone-400"
                      }`}
                    >
                      {opt.label}
                      {opt.priceDelta > 0
                        ? ` (+${formatRupiah(opt.priceDelta)})`
                        : ""}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}

          <div>
            <label
              htmlFor="variant-notes"
              className="mb-1.5 block text-xs font-semibold text-stone-700"
            >
              Catatan Khusus (opsional)
            </label>
            <textarea
              id="variant-notes"
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Contoh: es sedikit, tanpa sedotan"
              className="w-full resize-none rounded-lg border border-stone-200 px-3 py-2 text-xs focus:border-stone-900 focus:outline-none"
            />
          </div>
        </div>

        <div className="mt-5 flex items-center justify-between gap-3 border-t border-stone-100 pt-4">
          <div className="flex items-center gap-2 rounded-lg border border-stone-200 p-1">
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              className="h-7 w-7 rounded-md text-sm font-bold hover:bg-stone-100"
            >
              −
            </button>
            <span className="w-6 text-center text-sm font-semibold">
              {quantity}
            </span>
            <button
              type="button"
              onClick={() => setQuantity((q) => q + 1)}
              className="h-7 w-7 rounded-md text-sm font-bold hover:bg-stone-100"
            >
              +
            </button>
          </div>

          <button
            type="button"
            onClick={handleConfirm}
            className="flex-1 rounded-xl bg-stone-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-stone-800"
          >
            Tambah &middot; {formatRupiah(unitPrice * quantity)}
          </button>
        </div>
      </div>
    </div>
  );
}
