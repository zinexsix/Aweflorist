<?php

namespace App\Http\Controllers\Admin;

use App\Enums\OrderStatus;
use App\Enums\PaymentMethod;
use App\Enums\PaymentStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\StorePaymentRequest;
use App\Http\Requests\Admin\UpdatePaymentStatusRequest;
use App\Models\Order;
use App\Models\Payment;
use Illuminate\Http\RedirectResponse;

/**
 * Pencatatan pembayaran (US-26). Mencatat dan memverifikasi pembayaran
 * tidak mengubah status pembayaran pesanan; admin mengubahnya sendiri.
 */
class PaymentController extends Controller
{
    public function store(StorePaymentRequest $request, Order $order): RedirectResponse
    {
        if ($order->getRawOriginal('order_status') === OrderStatus::Dibatalkan->value) {
            return back()->withErrors([
                'amount' => 'Pesanan yang dibatalkan tidak bisa dicatat pembayarannya.',
            ]);
        }

        $order->payments()->create([
            'amount' => $request->integer('amount'),
            'paid_at' => $request->string('paid_at')->toString(),
            'method' => PaymentMethod::from($request->string('method')->toString()),
            'notes' => $request->filled('notes') ? trim($request->string('notes')->toString()) : null,
            'recorded_by' => $request->user()?->id,
        ]);

        return back()->with('success', 'Pembayaran dicatat.');
    }

    public function verify(Payment $payment): RedirectResponse
    {
        if (! $payment->is_verified) {
            $payment->update(['is_verified' => true, 'verified_at' => now()]);
        }

        return back()->with('success', 'Pembayaran diverifikasi.');
    }

    public function updateStatus(UpdatePaymentStatusRequest $request, Order $order): RedirectResponse
    {
        $order->update([
            'payment_status' => PaymentStatus::from($request->string('payment_status')->toString()),
        ]);

        return back()->with('success', 'Status pembayaran diperbarui.');
    }
}
