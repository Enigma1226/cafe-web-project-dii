<?php

namespace App\Http\Requests;

use Illuminate\Contracts\Validation\Validator;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Http\Exceptions\HttpResponseException;
use Illuminate\Validation\Rule;

class StoreOrderRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'customerName' => ['required', 'string', 'max:100'],
            'orderType' => ['required', 'string', Rule::in(['DINE_IN', 'TAKEAWAY'])],
            'tableId' => ['nullable', 'required_if:orderType,DINE_IN', 'string', 'max:50'],
            'paymentMethod' => ['required', 'string', Rule::in(['QRIS', 'CASH'])],
            'items' => ['required', 'array', 'min:1'],
            'items.*.productId' => ['required', 'integer', 'exists:products,id'],
            'items.*.variantSummary' => ['nullable', 'string', 'max:100'],
            'items.*.note' => ['nullable', 'string', 'max:255'],
            'items.*.quantity' => ['required', 'integer', 'min:1', 'max:99'],
        ];
    }

    protected function failedValidation(Validator $validator): void
    {
        throw new HttpResponseException(
            response()->json([
                'success' => false,
                'message' => 'Data pesanan tidak valid.',
                'data' => null,
                'errors' => $validator->errors(),
            ], 422)
        );
    }
}
