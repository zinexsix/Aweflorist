<?php

namespace App\Models;

use App\Enums\CustomRequestApproval;
use App\Enums\CustomRequestStatus;
use Database\Factories\CustomRequestFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Fillable(['request_number', 'customer_id', 'product_id', 'budget', 'theme_color', 'bouquet_type', 'needed_at', 'reference_image_path', 'notes', 'card_message', 'total_price', 'down_payment', 'status', 'approval_status', 'approved_at', 'approval_note'])]
class CustomRequest extends Model
{
    /** @use HasFactory<CustomRequestFactory> */
    use HasFactory;

    protected function casts(): array
    {
        return [
            'status' => CustomRequestStatus::class,
            'approval_status' => CustomRequestApproval::class,
            'approved_at' => 'datetime',
            'needed_at' => 'date',
            'budget' => 'decimal:2',
            'total_price' => 'decimal:2',
            'down_payment' => 'decimal:2',
        ];
    }

    /**
     * Permintaan baru selalu menunggu persetujuan admin.
     *
     * @var array<string, mixed>
     */
    protected $attributes = [
        'approval_status' => 'menunggu',
    ];

    /**
     * Isian formulir kertas yang dibaca halaman konfirmasi dan detail admin.
     *
     * @return array{orderDate: string, cardMessage: string|null, totalPrice: int|null, downPayment: int|null, remainingPayment: int|null}
     */
    public function orderFormProps(): array
    {
        $total = $this->total_price === null ? null : (int) $this->total_price;
        $downPayment = $this->down_payment === null ? null : (int) $this->down_payment;

        return [
            'orderDate' => $this->created_at?->format('Y-m-d') ?? '',
            'cardMessage' => $this->card_message,
            'totalPrice' => $total,
            'downPayment' => $downPayment,
            'remainingPayment' => $total === null ? null : $total - ($downPayment ?? 0),
        ];
    }

    public function getRouteKeyName(): string
    {
        return 'request_number';
    }

    /**
     * @return BelongsTo<Customer, $this>
     */
    public function customer(): BelongsTo
    {
        return $this->belongsTo(Customer::class);
    }

    /**
     * @return BelongsTo<Product, $this>
     */
    public function product(): BelongsTo
    {
        return $this->belongsTo(Product::class);
    }
}
