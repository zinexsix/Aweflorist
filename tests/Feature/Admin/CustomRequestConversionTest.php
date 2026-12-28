<?php

use App\Enums\CustomRequestApproval;
use App\Enums\CustomRequestStatus;
use App\Enums\OrderStatus;
use App\Enums\PaymentStatus;
use App\Models\CustomRequest;
use App\Models\Order;
use App\Models\Payment;
use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;

beforeEach(function () {
    $this->actingAs(User::factory()->create());
});

/** Permintaan yang sudah disetujui admin dan punya total harga. */
function approvedCustomRequest(array $attributes = []): CustomRequest
{
    return CustomRequest::factory()->create([
        'approval_status' => CustomRequestApproval::Disetujui,
        'status' => CustomRequestStatus::Disepakati,
        'approved_at' => now(),
        'total_price' => 150000,
        'down_payment' => 50000,
        ...$attributes,
    ]);
}

test('tamu diarahkan ke login saat menjadikan permintaan sebagai pesanan', function () {
    $this->app['auth']->forgetGuards();

    $customRequest = approvedCustomRequest();

    $this->post(route('admin.custom-requests.convert', $customRequest))
        ->assertRedirect(route('login'));

    expect(Order::count())->toBe(0);
    expect($customRequest->fresh()->order_id)->toBeNull();
});

test('permintaan disetujui dijadikan pesanan dengan total dan tanggal yang sama', function () {
    $customRequest = approvedCustomRequest([
        'bouquet_type' => 'Buket Wisuda',
        'theme_color' => 'Putih',
        'card_message' => 'Happy Graduation!',
        'notes' => 'Tolong pita emas.',
    ]);

    $response = $this->post(route('admin.custom-requests.convert', $customRequest));

    $order = Order::query()->with('items')->firstOrFail();

    $response->assertRedirect(route('admin.orders.show', $order))
        ->assertSessionHas('success', 'Permintaan dijadikan pesanan '.$order->order_number.'.');

    expect($order->order_number)->toStartWith('AWF-')
        ->and($order->customer_id)->toBe($customRequest->customer_id)
        ->and($order->needed_at->toDateString())->toBe($customRequest->needed_at->toDateString())
        ->and($order->order_status)->toBe(OrderStatus::Dikonfirmasi)
        ->and($order->payment_status)->toBe(PaymentStatus::BelumDibayar)
        ->and((int) $order->total_amount)->toBe(150000)
        ->and($order->notes)->toBe("Warna wrapping: Putih\nPesan kartu ucapan: Happy Graduation!\nCatatan pelanggan: Tolong pita emas.");

    expect($order->items)->toHaveCount(1);
    $item = $order->items->first();
    expect($item->product_id)->toBeNull()
        ->and($item->product_name_snapshot)->toBe('Buket Custom: Buket Wisuda')
        ->and((int) $item->unit_price_snapshot)->toBe(150000)
        ->and($item->quantity)->toBe(1)
        ->and((int) $item->subtotal)->toBe(150000);

    expect($customRequest->fresh()->order_id)->toBe($order->id);
});

test('baris kosong dilewati saat menyusun catatan pesanan', function () {
    $customRequest = approvedCustomRequest([
        'theme_color' => 'Merah',
        'card_message' => null,
        'notes' => null,
    ]);

    $this->post(route('admin.custom-requests.convert', $customRequest));

    expect(Order::firstOrFail()->notes)->toBe('Warna wrapping: Merah');
});

test('pesanan hasil konversi masuk tindak lanjut dan pembayarannya bisa dicatat', function () {
    $customRequest = approvedCustomRequest();

    $this->post(route('admin.custom-requests.convert', $customRequest));

    $order = Order::firstOrFail();

    expect(Order::query()->needsFollowUp()->pluck('id')->all())->toBe([$order->id]);

    $this->post(route('admin.payments.store', $order), [
        'amount' => 50000,
        'paid_at' => now()->toDateString(),
        'method' => 'transfer',
    ])->assertSessionHasNoErrors();

    expect($order->payments()->count())->toBe(1);
});

test('konversi tidak membuat pembayaran dari DP yang disepakati', function () {
    $customRequest = approvedCustomRequest(['down_payment' => 50000]);

    $this->post(route('admin.custom-requests.convert', $customRequest));

    expect(Payment::count())->toBe(0);
});

test('permintaan menunggu, ditolak, atau tanpa total harga tidak bisa dikonversi', function (array $attributes) {
    $customRequest = CustomRequest::factory()->create($attributes);

    $this->from(route('admin.custom-requests.show', $customRequest))
        ->post(route('admin.custom-requests.convert', $customRequest))
        ->assertRedirect(route('admin.custom-requests.show', $customRequest))
        ->assertSessionHasErrors('conversion');

    expect(Order::count())->toBe(0);
    expect($customRequest->fresh()->order_id)->toBeNull();
})->with([
    'menunggu' => [['approval_status' => CustomRequestApproval::Menunggu, 'total_price' => 150000]],
    'ditolak' => [['approval_status' => CustomRequestApproval::Ditolak, 'total_price' => null]],
    'disetujui tanpa total' => [['approval_status' => CustomRequestApproval::Disetujui, 'total_price' => null]],
]);

test('mengirim konversi dua kali hanya menghasilkan satu pesanan', function () {
    $customRequest = approvedCustomRequest();

    $this->post(route('admin.custom-requests.convert', $customRequest))
        ->assertSessionHasNoErrors();

    $this->post(route('admin.custom-requests.convert', $customRequest))
        ->assertSessionHasErrors('conversion');

    expect(Order::count())->toBe(1);
});

test('keputusan persetujuan terkunci setelah dikonversi', function () {
    $customRequest = approvedCustomRequest();

    $this->post(route('admin.custom-requests.convert', $customRequest));

    $this->patch(route('admin.custom-requests.approval', $customRequest), [
        'approval_status' => 'ditolak',
        'approval_note' => 'Berubah pikiran.',
    ])->assertSessionHasErrors([
        'approval_status' => 'Permintaan sudah dijadikan pesanan; keputusan tidak bisa diubah.',
    ]);

    $customRequest->refresh();

    expect($customRequest->approval_status)->toBe(CustomRequestApproval::Disetujui)
        ->and((int) $customRequest->total_price)->toBe(150000);
});

test('pesanan yang dibatalkan tidak membuka konversi lagi', function () {
    $customRequest = approvedCustomRequest();

    $this->post(route('admin.custom-requests.convert', $customRequest));

    Order::firstOrFail()->update(['order_status' => OrderStatus::Dibatalkan]);

    $this->post(route('admin.custom-requests.convert', $customRequest))
        ->assertSessionHasErrors('conversion');

    expect(Order::count())->toBe(1);
});

test('detail permintaan memberi tahu apakah bisa dikonversi dan nomor pesanannya', function () {
    $customRequest = approvedCustomRequest();

    $this->get(route('admin.custom-requests.show', $customRequest))
        ->assertInertia(fn (Assert $page) => $page
            ->where('request.canConvert', true)
            ->where('request.orderNumber', null));

    $this->post(route('admin.custom-requests.convert', $customRequest));

    $order = Order::firstOrFail();

    $this->get(route('admin.custom-requests.show', $customRequest))
        ->assertInertia(fn (Assert $page) => $page
            ->where('request.canConvert', false)
            ->where('request.orderNumber', $order->order_number));
});

test('detail pesanan menampilkan nomor permintaan asal, dan null untuk pesanan katalog', function () {
    $customRequest = approvedCustomRequest();

    $this->post(route('admin.custom-requests.convert', $customRequest));

    $this->get(route('admin.orders.show', Order::firstOrFail()))
        ->assertInertia(fn (Assert $page) => $page
            ->component('admin/orders/show')
            ->where('order.customRequestNumber', $customRequest->request_number));

    $catalogOrder = Order::factory()->create();

    $this->get(route('admin.orders.show', $catalogOrder))
        ->assertInertia(fn (Assert $page) => $page
            ->where('order.customRequestNumber', null));
});
