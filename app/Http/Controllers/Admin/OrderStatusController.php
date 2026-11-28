<?php

namespace App\Http\Controllers\Admin;

use App\Enums\OrderStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\UpdateOrderStatusRequest;
use App\Models\Order;
use Illuminate\Http\RedirectResponse;

/** Ubah status pesanan (US-22). Hanya `order_status`; status pembayaran diurus US-26. */
class OrderStatusController extends Controller
{
    public function __invoke(UpdateOrderStatusRequest $request, Order $order): RedirectResponse
    {
        if (in_array($order->getRawOriginal('order_status'), [OrderStatus::Selesai->value, OrderStatus::Dibatalkan->value], true)) {
            return back()->withErrors([
                'order_status' => 'Pesanan yang sudah selesai atau dibatalkan tidak bisa diubah.',
            ]);
        }

        $order->update([
            'order_status' => OrderStatus::from($request->string('order_status')->toString()),
        ]);

        return back()->with('success', 'Status pesanan diperbarui.');
    }
}
