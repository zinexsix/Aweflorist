<?php

namespace App\Http\Controllers\Admin;

use App\Enums\OrderStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\UpdateOrderStatusRequest;
use App\Models\Order;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\DB;

/**
 * Ubah status pesanan (US-22). Hanya `order_status`; status pembayaran diurus US-26.
 * Setiap perubahan dicatat di riwayat status (US-32).
 */
class OrderStatusController extends Controller
{
    public function __invoke(UpdateOrderStatusRequest $request, Order $order): RedirectResponse
    {
        if (in_array($order->getRawOriginal('order_status'), [OrderStatus::Selesai->value, OrderStatus::Dibatalkan->value], true)) {
            return back()->withErrors([
                'order_status' => 'Pesanan yang sudah selesai atau dibatalkan tidak bisa diubah.',
            ]);
        }

        $newStatus = OrderStatus::from($request->string('order_status')->toString());
        $oldStatus = OrderStatus::from($order->getRawOriginal('order_status'));

        // Status yang sama tidak mengubah apa pun dan tidak menambah riwayat.
        if ($oldStatus === $newStatus) {
            return back()->with('success', 'Status pesanan tidak berubah.');
        }

        $note = trim($request->string('note')->toString());

        DB::transaction(function () use ($order, $oldStatus, $newStatus, $note, $request): void {
            $order->update(['order_status' => $newStatus]);

            $order->statusHistories()->create([
                'from_status' => $oldStatus,
                'to_status' => $newStatus,
                'note' => $note === '' ? null : $note,
                'changed_by' => $request->user()?->getKey(),
            ]);
        });

        return back()->with('success', 'Status pesanan diperbarui.');
    }
}
