"use client";

import { useMemo, useState } from "react";
import type { FormEvent } from "react";
import type { MenuCategory, MenuProduct } from "@/models/menuModel";
import { createOrder, getApiErrorMessage } from "@/lib/cafeApi";
import type { Order, OrderType, PaymentMethod } from "@/models/orderModel";

export type CategoryFilter = "Semua" | MenuCategory;
export type { OrderType, PaymentMethod };

export const CATEGORY_FILTERS: CategoryFilter[] = [
  "Semua",
  "Kopi",
  "Non-Kopi",
  "Makanan",
];

export type CartItem = {
  cartKey: string;
  productId: string;
  name: string;
  variant: string;
  notes: string;
  unitPrice: number;
  quantity: number;
};

export type AddToCartPayload = {
  product: MenuProduct;
  variant: string;
  priceDelta: number;
  quantity: number;
  notes: string;
};

export function useCustomerOrder(
  products: MenuProduct[],
  defaultTableId: string
) {
  const [activeCategory, setActiveCategory] =
    useState<CategoryFilter>("Semua");
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<MenuProduct | null>(
    null
  );

  const [orderType, setOrderType] = useState<OrderType>("DINE_IN");
  const [customerName, setCustomerName] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("QRIS");
  const [formError, setFormError] = useState<string | null>(null);
  const [orderSuccess, setOrderSuccess] = useState<Order | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isTableReadOnly = orderType === "DINE_IN";
  const tableNumber = orderType === "DINE_IN" ? defaultTableId : "";

  const filteredProducts = useMemo(() => {
    if (activeCategory === "Semua") return products;
    return products.filter((item) => item.category === activeCategory);
  }, [activeCategory, products]);

  const totalItems = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const totalPrice = useMemo(
    () => cart.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0),
    [cart]
  );

  const openProductModal = (product: MenuProduct) => {
    if (!product.available) return;
    setSelectedProduct(product);
  };

  const closeProductModal = () => setSelectedProduct(null);

  const addToCart = ({
    product,
    variant,
    priceDelta,
    quantity,
    notes,
  }: AddToCartPayload) => {
    const cleanVariant = variant.trim();
    const cleanNotes = notes.trim();
    const cartKey = `${product.id}-${cleanVariant}-${cleanNotes}`;
    const unitPrice = product.price + priceDelta;

    setCart((prev) => {
      const existing = prev.find((item) => item.cartKey === cartKey);
      if (existing) {
        return prev.map((item) =>
          item.cartKey === cartKey
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      }
      return [
        ...prev,
        {
          cartKey,
          productId: product.id,
          name: product.name,
          variant: cleanVariant,
          notes: cleanNotes,
          unitPrice,
          quantity,
        },
      ];
    });
    setSelectedProduct(null);
  };

  const updateQuantity = (cartKey: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.cartKey === cartKey
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const submitOrder = async (e: FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    const trimmedName = customerName.trim();
    if (cart.length === 0) {
      setFormError("Keranjang masih kosong.");
      return;
    }
    if (!trimmedName) {
      setFormError("Nama pemesan wajib diisi.");
      return;
    }

    setIsSubmitting(true);
    setFormError(null);
    try {
      const newOrder = await createOrder({
        customerName: trimmedName,
        orderType,
        tableId: orderType === "DINE_IN" ? defaultTableId : null,
        paymentMethod,
        items: cart.map((item) => ({
          productId: item.productId,
          variantSummary: item.variant || undefined,
          note: item.notes || undefined,
          quantity: item.quantity,
        })),
      });

      setOrderSuccess(newOrder);
      setCart([]);
      setCustomerName("");
      setIsCartOpen(false);
    } catch (error) {
      setFormError(getApiErrorMessage(error));
    } finally {
      setIsSubmitting(false);
    }
  };

  const dismissSuccess = () => setOrderSuccess(null);

  return {
    activeCategory,
    setActiveCategory,
    filteredProducts,
    cart,
    totalItems,
    totalPrice,
    isCartOpen,
    setIsCartOpen,
    selectedProduct,
    openProductModal,
    closeProductModal,
    orderType,
    setOrderType,
    tableNumber,
    isTableReadOnly,
    customerName,
    setCustomerName,
    paymentMethod,
    setPaymentMethod,
    formError,
    isSubmitting,
    orderSuccess,
    dismissSuccess,
    addToCart,
    updateQuantity,
    submitOrder,
  };
}
