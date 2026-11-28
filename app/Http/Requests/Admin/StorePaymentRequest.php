<?php

namespace App\Http\Requests\Admin;

use App\Enums\PaymentMethod;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StorePaymentRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'amount' => ['required', 'integer', 'min:1000', 'max:100000000'],
            'paid_at' => ['required', 'date_format:Y-m-d', 'before_or_equal:today'],
            'method' => ['required', Rule::enum(PaymentMethod::class)],
            'notes' => ['nullable', 'string', 'max:500'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function attributes(): array
    {
        return [
            'amount' => 'nominal',
            'paid_at' => 'tanggal bayar',
            'method' => 'metode pembayaran',
            'notes' => 'catatan',
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'amount.required' => 'Isi nominal pembayaran.',
            'amount.integer' => 'Nominal harus berupa angka bulat.',
            'amount.min' => 'Nominal minimal Rp1.000.',
            'amount.max' => 'Nominal maksimal Rp100.000.000.',
            'paid_at.required' => 'Isi tanggal bayar.',
            'paid_at.date_format' => 'Format tanggal bayar tidak valid.',
            'paid_at.before_or_equal' => 'Tanggal bayar tidak boleh di masa depan.',
            'method.required' => 'Pilih metode pembayaran.',
            'method.enum' => 'Metode pembayaran tidak dikenal.',
            'notes.max' => 'Catatan maksimal 500 karakter.',
        ];
    }
}
