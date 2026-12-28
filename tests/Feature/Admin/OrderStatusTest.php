<?php

use App\Actions\PlaceOrder;
use App\Enums\OrderStatus;
use App\Enums\PaymentStatus;
use App\Models\Order;
use App\Models\OrderStatusHistory;
use App\Models\Product;
use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;

beforeEach(function () {
    $this->actingAs(User::factory()->create());
});

test('tamu diarahkan ke halaman login saat mengubah status pesanan', function () {
    $order = Order::factory()->create();
    $this->app['auth']->forgetGuards();

    $this->patch(route('admin.orders.status', $order), ['order_status' => 'dikonfirmasi'])
        ->assertRedirect(route('login'));

    expect($order->fresh()->order_status)->toBe(OrderStatus::MenungguKonfirmasi);
});

test('admin mengubah status pesanan tanpa mengubah status pembayaran', function () {
    $order = Order::factory()->create(['payment_status' => PaymentStatus::Dp]);

    $this->from(route('admin.orders.show', $order))
        ->patch(route('admin.orders.status', $order), ['order_status' => 'dikonfirmasi'])
        ->assertRedirect(route('admin.orders.show', $order))
        ->assertSessionHas('success', 'Status pesanan diperbarui.');

    $order->refresh();
    expect($order->order_status)->toBe(OrderStatus::Dikonfirmasi)
        ->and($order->payment_status)->toBe(PaymentStatus::Dp);
});

test('pesanan selesai atau dibatalkan tidak bisa diubah statusnya', function (OrderStatus $final) {
    $order = Order::factory()->create(['order_status' => $final]);

    $this->patch(route('admin.orders.status', $order), ['order_status' => 'diproses'])
        ->assertSessionHasErrors(['order_status' => 'Pesanan yang sudah selesai atau dibatalkan tidak bisa diubah.']);

    expect($order->fresh()->order_status)->toBe($final);
})->with([OrderStatus::Selesai, OrderStatus::Dibatalkan]);

test('nilai status di luar daftar ditolak', function () {
    $order = Order::factory()->create();

    $this->patch(route('admin.orders.status', $order), ['order_status' => 'dikirim_ke_bulan'])
        ->assertSessionHasErrors(['order_status' => 'Status pesanan tidak dikenal.']);

    $this->patch(route('admin.orders.status', $order), [])
        ->assertSessionHasErrors(['order_status' => 'Pilih status pesanan.']);

    expect($order->fresh()->order_status)->toBe(OrderStatus::MenungguKonfirmasi);
});

// --- US-32 Latif: riwayat status ---

test('pesanan baru dari website langsung punya satu riwayat Menunggu Konfirmasi', function () {
    // Pelanggan memesan tanpa login, jadi tidak ada admin yang tercatat.
    $this->app['auth']->forgetGuards();

    $order = app(PlaceOrder::class)->handle(Product::factory()->create(), [
        'name' => 'Fina',
        'phone' => '081234567890',
        'quantity' => 1,
        'needed_at' => now()->addDays(2)->toDateString(),
    ]);

    $histories = $order->statusHistories()->get();

    expect($histories)->toHaveCount(1);
    expect($histories->first()->from_status)->toBeNull()
        ->and($histories->first()->to_status)->toBe(OrderStatus::MenungguKonfirmasi)
        ->and($histories->first()->changed_by)->toBeNull();
});

test('setiap perubahan status mencatat status lama, baru, admin, dan catatan', function () {
    $admin = User::factory()->create(['name' => 'Admin Uji']);
    $this->actingAs($admin);
    $order = Order::factory()->create();

    $this->patch(route('admin.orders.status', $order), [
        'order_status' => 'dikonfirmasi',
        'note' => 'Sudah dihubungi lewat WhatsApp.',
    ])->assertSessionHasNoErrors();

    $history = $order->statusHistories()->latest('id')->first();

    expect($order->statusHistories()->count())->toBe(2)
        ->and($history->from_status)->toBe(OrderStatus::MenungguKonfirmasi)
        ->and($history->to_status)->toBe(OrderStatus::Dikonfirmasi)
        ->and($history->note)->toBe('Sudah dihubungi lewat WhatsApp.')
        ->and($history->changed_by)->toBe($admin->id)
        ->and($history->created_at)->not->toBeNull();
});

test('catatan kosong disimpan sebagai null', function () {
    $order = Order::factory()->create();

    $this->patch(route('admin.orders.status', $order), ['order_status' => 'diproses', 'note' => '   ']);

    expect($order->statusHistories()->latest('id')->first()->note)->toBeNull();
});

test('status yang sama tidak menambah riwayat', function () {
    $order = Order::factory()->create(['order_status' => OrderStatus::Diproses]);
    $before = $order->statusHistories()->count();

    $this->patch(route('admin.orders.status', $order), ['order_status' => 'diproses'])
        ->assertSessionHas('success', 'Status pesanan tidak berubah.');

    expect($order->statusHistories()->count())->toBe($before);
});

test('perubahan yang ditolak tidak menambah riwayat', function () {
    $order = Order::factory()->create(['order_status' => OrderStatus::Selesai]);
    $before = $order->statusHistories()->count();

    $this->patch(route('admin.orders.status', $order), ['order_status' => 'diproses', 'note' => 'Coba ubah.'])
        ->assertSessionHasErrors('order_status');

    $this->patch(route('admin.orders.status', Order::factory()->create()), ['order_status' => 'ngawur']);

    expect($order->statusHistories()->count())->toBe($before)
        ->and(OrderStatusHistory::where('note', 'Coba ubah.')->exists())->toBeFalse();
});

test('catatan 255 karakter diterima dan 256 karakter ditolak', function () {
    $order = Order::factory()->create();

    $this->patch(route('admin.orders.status', $order), [
        'order_status' => 'dikonfirmasi',
        'note' => str_repeat('a', 256),
    ])->assertSessionHasErrors(['note' => 'Catatan maksimal 255 karakter.']);

    expect($order->fresh()->order_status)->toBe(OrderStatus::MenungguKonfirmasi);

    $this->patch(route('admin.orders.status', $order), [
        'order_status' => 'dikonfirmasi',
        'note' => str_repeat('a', 255),
    ])->assertSessionHasNoErrors();

    expect($order->fresh()->order_status)->toBe(OrderStatus::Dikonfirmasi);
});

test('detail pesanan menampilkan riwayat dengan yang terbaru di atas', function () {
    $this->actingAs(User::factory()->create(['name' => 'Admin Uji']));
    $order = Order::factory()->create();

    $this->travel(5)->minutes();
    $this->patch(route('admin.orders.status', $order), ['order_status' => 'dikonfirmasi', 'note' => 'Oke.']);

    $this->get(route('admin.orders.show', $order))
        ->assertInertia(fn (Assert $page) => $page
            ->component('admin/orders/show')
            ->has('statusHistories', 2)
            ->where('statusHistories.0.from.value', 'menunggu_konfirmasi')
            ->where('statusHistories.0.to.value', 'dikonfirmasi')
            ->where('statusHistories.0.note', 'Oke.')
            ->where('statusHistories.0.changedBy', 'Admin Uji')
            ->where('statusHistories.1.from', null)
            ->where('statusHistories.1.to.value', 'menunggu_konfirmasi'));
});

test('pesanan lama tanpa riwayat tampil tanpa galat', function () {
    $order = Order::factory()->create();
    $order->statusHistories()->delete();

    $this->get(route('admin.orders.show', $order))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->has('statusHistories', 0));
});
