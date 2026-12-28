<?php

namespace App\Actions;

use App\Enums\OrderStatus;
use App\Enums\PaymentStatus;
use App\Models\CustomRequest;
use App\Models\Order;
use App\Support\ReferenceNumber;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

/**
 * Menjadikan permintaan buket custom yang disetujui sebagai pesanan (US-31).
 * Semua langkah ada dalam satu transaksi, dan permintaan dikunci supaya dua klik
 * bersamaan tidak menghasilkan dua pesanan.
 *
 * DP yang disepakati bukan pembayaran: tidak ada baris `payments` yang dibuat.
 */
class ConvertCustomRequest
{
    public function handle(CustomRequest $customRequest): Order
    {
        return DB::transaction(function () use ($customRequest): Order {
            $customRequest = CustomRequest::query()
                ->whereKey($customRequest->getKey())
                ->lockForUpdate()
                ->firstOrFail();

            if (! $customRequest->canBeConverted()) {
                throw ValidationException::withMessages([
                    'conversion' => 'Hanya permintaan yang sudah disetujui, memiliki total harga, dan belum dijadikan pesanan yang bisa dikonversi.',
                ]);
            }

            $total = (int) $customRequest->total_price;

            $order = Order::query()->create([
                'order_number' => ReferenceNumber::generate('AWF', Order::class, 'order_number'),
                'customer_id' => $customRequest->customer_id,
                'order_status' => OrderStatus::Dikonfirmasi,
                'payment_status' => PaymentStatus::BelumDibayar,
                'needed_at' => $customRequest->needed_at,
                'notes' => $this->notes($customRequest),
                'total_amount' => $total,
            ]);

            // Item custom tidak punya produk katalog, jadi product_id dikosongkan.
            $order->items()->create([
                'product_id' => null,
                'product_name_snapshot' => Str::limit('Buket Custom: '.$customRequest->bouquet_type, 150, ''),
                'unit_price_snapshot' => $total,
                'quantity' => 1,
                'subtotal' => $total,
            ]);

            $customRequest->update(['order_id' => $order->getKey()]);

            return $order;
        });
    }

    /**
     * Warna wrapping, pesan kartu ucapan, dan catatan pelanggan; baris kosong dilewati.
     */
    private function notes(CustomRequest $customRequest): ?string
    {
        $lines = array_filter([
            $this->line('Warna wrapping', $customRequest->theme_color),
            $this->line('Pesan kartu ucapan', $customRequest->card_message),
            $this->line('Catatan pelanggan', $customRequest->notes),
        ]);

        return $lines === [] ? null : implode("\n", $lines);
    }

    private function line(string $label, ?string $value): ?string
    {
        $value = trim((string) $value);

        return $value === '' ? null : $label.': '.$value;
    }
}
