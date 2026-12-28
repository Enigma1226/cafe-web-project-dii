<?php

namespace App\Http\Requests;

use Illuminate\Contracts\Validation\Validator;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Http\Exceptions\HttpResponseException;
use Illuminate\Validation\Rule;

class UpdateOrderRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'paymentStatus' => ['sometimes', 'required', 'string', Rule::in(['UNPAID', 'PAID'])],
            'status' => ['sometimes', 'required', 'string', Rule::in(['PENDING', 'PREPARING', 'COMPLETED'])],
        ];
    }

    public function after(): array
    {
        return [
            function (Validator $validator): void {
                if (! $this->hasAny(['paymentStatus', 'status'])) {
                    $validator->errors()->add(
                        'payload',
                        'Minimal salah satu dari paymentStatus atau status harus diisi.'
                    );
                }
            },
        ];
    }

    protected function failedValidation(Validator $validator): void
    {
        throw new HttpResponseException(
            response()->json([
                'success' => false,
                'message' => 'Data pembaruan pesanan tidak valid.',
                'data' => null,
                'errors' => $validator->errors(),
            ], 422)
        );
    }
}
