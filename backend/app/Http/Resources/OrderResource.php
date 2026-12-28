<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class OrderResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'orderNumber' => $this->order_number,
            'customerName' => $this->customer_name,
            'orderType' => $this->order_type,
            'tableId' => $this->table_id,
            'paymentMethod' => $this->payment_method,
            'paymentStatus' => $this->payment_status,
            'status' => $this->status,
            'totalPrice' => (int) $this->total_price,
            'createdAt' => $this->created_at?->toISOString(),
            'items' => OrderItemResource::collection($this->whenLoaded('items')),
        ];
    }
}
