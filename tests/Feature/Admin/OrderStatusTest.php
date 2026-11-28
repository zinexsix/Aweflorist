<?php

use App\Enums\OrderStatus;
use App\Enums\PaymentStatus;
use App\Models\Order;
use App\Models\User;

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
