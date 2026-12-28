<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class OrderItemResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'productId' => $this->product_id,
            'name' => $this->product_name,
            'variantSummary' => $this->variant_summary,
            'note' => $this->note,
            'quantity' => (int) $this->quantity,
            'price' => (int) $this->price,
        ];
    }
}
