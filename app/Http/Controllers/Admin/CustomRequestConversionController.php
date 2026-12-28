<?php

namespace App\Http\Controllers\Admin;

use App\Actions\ConvertCustomRequest;
use App\Http\Controllers\Controller;
use App\Models\CustomRequest;
use Illuminate\Http\RedirectResponse;

/** Jadikan permintaan buket custom yang disetujui sebagai pesanan (US-31). */
class CustomRequestConversionController extends Controller
{
    public function __invoke(CustomRequest $customRequest, ConvertCustomRequest $convert): RedirectResponse
    {
        // Syarat tidak terpenuhi: action melempar ValidationException (galat `conversion`).
        $order = $convert->handle($customRequest);

        return to_route('admin.orders.show', $order)
            ->with('success', 'Permintaan dijadikan pesanan '.$order->order_number.'.');
    }
}
