<?php

namespace App\Http\Requests\Admin;

use App\Enums\CustomRequestApproval;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class CustomRequestApprovalRequest extends FormRequest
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
            'approval_status' => [
                'required',
                Rule::in([
                    CustomRequestApproval::Disetujui->value,
                    CustomRequestApproval::Ditolak->value,
                ]),
            ],
            'approval_note' => [
                'nullable',
                'string',
                'max:500',
                'required_if:approval_status,'.CustomRequestApproval::Ditolak->value,
            ],
            'total_price' => [
                'nullable',
                'required_if:approval_status,'.CustomRequestApproval::Disetujui->value,
                'integer',
                'min:10000',
                'max:100000000',
            ],
            'down_payment' => ['nullable', 'integer', 'min:0', 'lte:total_price'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function attributes(): array
    {
        return [
            'approval_status' => 'keputusan',
            'approval_note' => 'catatan persetujuan',
            'total_price' => 'total harga',
            'down_payment' => 'DP',
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'approval_status.required' => 'Pilih keputusan persetujuan.',
            'approval_status.in' => 'Pilih Disetujui atau Ditolak.',
            'approval_note.required_if' => 'Tulis alasan penolakan.',
            'approval_note.max' => 'Alasan penolakan maksimal 500 karakter.',
            'total_price.required_if' => 'Total harga wajib diisi saat menyetujui.',
            'total_price.integer' => 'Total harga harus berupa angka.',
            'total_price.min' => 'Total harga minimal Rp 10.000.',
            'total_price.max' => 'Total harga maksimal Rp 100.000.000.',
            'down_payment.integer' => 'DP harus berupa angka.',
            'down_payment.min' => 'DP tidak boleh negatif.',
            'down_payment.lte' => 'DP tidak boleh lebih dari total harga.',
        ];
    }
}
