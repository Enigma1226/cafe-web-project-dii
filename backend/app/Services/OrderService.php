<?php

namespace App\Services;

use App\Models\Order;
use App\Models\Product;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class OrderService
{
    public function createOrder(array $data): Order
    {
        return DB::transaction(function () use ($data) {
            $productIds = collect($data['items'])->pluck('productId')->unique();
            $products = Product::whereIn('id', $productIds)->get()->keyBy('id');

            $totalPrice = 0;
            $itemsToCreate = [];

            foreach ($data['items'] as $item) {
                $product = $products->get($item['productId']);

                if (! $product || ! $product->available) {
                    throw ValidationException::withMessages([
                        'items' => ["Produk ID {$item['productId']} sedang tidak tersedia."],
                    ]);
                }

                $totalPrice += $product->price * $item['quantity'];

                $itemsToCreate[] = [
                    'product_id' => $product->id,
                    'product_name' => $product->name,
                    'variant_summary' => $item['variantSummary'] ?? null,
                    'note' => $item['note'] ?? null,
                    'quantity' => $item['quantity'],
                    'price' => $product->price,
                ];
            }

            $order = Order::create([
                'customer_name' => $data['customerName'],
                'order_type' => $data['orderType'],
                'table_id' => $data['orderType'] === 'TAKEAWAY' ? null : ($data['tableId'] ?? null),
                'payment_method' => $data['paymentMethod'],
                'payment_status' => 'UNPAID',
                'status' => 'PENDING',
                'total_price' => $totalPrice,
            ]);

            $order->update([
                'order_number' => 'ORD-'.str_pad((string) $order->id, 3, '0', STR_PAD_LEFT),
            ]);

            $order->items()->createMany($itemsToCreate);

            return $order->load('items');
        });
    }

    public function updateOrder(Order $order, array $data): Order
    {
        $payload = [];

        if (array_key_exists('paymentStatus', $data)) {
            $payload['payment_status'] = $data['paymentStatus'];
        }

        if (array_key_exists('status', $data)) {
            $payload['status'] = $data['status'];
        }

        $order->update($payload);

        return $order->load('items');
    }
}
