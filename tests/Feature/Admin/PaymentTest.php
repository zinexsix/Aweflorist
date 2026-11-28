<?php

use App\Enums\OrderStatus;
use App\Enums\PaymentMethod;
use App\Enums\PaymentStatus;
use App\Models\Order;
use App\Models\Payment;
use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;

beforeEach(function () {
    $this->admin = User::factory()->create(['name' => 'Admin Toko']);
    $this->actingAs($this->admin);
});

test('tamu diarahkan ke halaman login saat mengelola pembayaran', function () {
    $order = Order::factory()->create();
    $payment = Payment::factory()->for($order)->create();
    $this->app['auth']->forgetGuards();

    $this->post(route('admin.payments.store', $order), [])->assertRedirect(route('login'));
    $this->patch(route('admin.payments.verify', $payment))->assertRedirect(route('login'));
    $this->patch(route('admin.orders.payment-status', $order), ['payment_status' => 'lunas'])
        ->assertRedirect(route('login'));

    expect($payment->fresh()->is_verified)->toBeFalse()
        ->and($order->fresh()->payment_status)->toBe(PaymentStatus::BelumDibayar);
});

test('admin mencatat pembayaran tanpa mengubah status pembayaran pesanan', function () {
    $order = Order::factory()->create();

    $this->post(route('admin.payments.store', $order), [
        'amount' => 50000,
        'paid_at' => now()->toDateString(),
        'method' => 'transfer',
        'notes' => 'Transfer a.n. Rina',
    ])->assertSessionHasNoErrors()->assertSessionHas('success', 'Pembayaran dicatat.');

    $payment = $order->payments()->sole();
    expect((int) $payment->amount)->toBe(50000)
        ->and($payment->method)->toBe(PaymentMethod::Transfer)
        ->and($payment->is_verified)->toBeFalse()
        ->and($payment->notes)->toBe('Transfer a.n. Rina')
        ->and($payment->recorded_by)->toBe($this->admin->id)
        ->and($order->fresh()->payment_status)->toBe(PaymentStatus::BelumDibayar);
});

test('admin memverifikasi pembayaran', function () {
    $payment = Payment::factory()->create();

    $this->patch(route('admin.payments.verify', $payment))
        ->assertSessionHas('success', 'Pembayaran diverifikasi.');

    $payment->refresh();
    expect($payment->is_verified)->toBeTrue()
        ->and($payment->verified_at)->not->toBeNull();
});

test('mengubah status pembayaran tidak mengubah status pesanan', function () {
    $order = Order::factory()->create(['order_status' => OrderStatus::Diproses]);

    $this->patch(route('admin.orders.payment-status', $order), ['payment_status' => 'lunas'])
        ->assertSessionHas('success', 'Status pembayaran diperbarui.');

    $order->refresh();
    expect($order->payment_status)->toBe(PaymentStatus::Lunas)
        ->and($order->order_status)->toBe(OrderStatus::Diproses);

    $this->patch(route('admin.orders.payment-status', $order), ['payment_status' => 'gratis'])
        ->assertSessionHasErrors(['payment_status' => 'Status pembayaran tidak dikenal.']);
});

test('pembayaran tidak valid ditolak', function (array $data, string $field, string $message) {
    $order = Order::factory()->create();

    $this->post(route('admin.payments.store', $order), array_merge([
        'amount' => 50000,
        'paid_at' => now()->toDateString(),
        'method' => 'transfer',
    ], $data))->assertSessionHasErrors([$field => $message]);

    expect($order->payments()->count())->toBe(0);
})->with([
    'nominal 0' => [['amount' => 0], 'amount', 'Nominal minimal Rp1.000.'],
    'tanggal masa depan' => [['paid_at' => '2099-01-01'], 'paid_at', 'Tanggal bayar tidak boleh di masa depan.'],
    'metode asing' => [['method' => 'kripto'], 'method', 'Metode pembayaran tidak dikenal.'],
]);

test('pesanan yang dibatalkan tidak bisa dicatat pembayarannya', function () {
    $order = Order::factory()->create(['order_status' => OrderStatus::Dibatalkan]);

    $this->post(route('admin.payments.store', $order), [
        'amount' => 50000,
        'paid_at' => now()->toDateString(),
        'method' => 'tunai',
    ])->assertSessionHasErrors(['amount' => 'Pesanan yang dibatalkan tidak bisa dicatat pembayarannya.']);

    expect($order->payments()->count())->toBe(0);
});

test('detail pesanan menampilkan daftar pembayaran dan pilihan metode', function () {
    $order = Order::factory()->create();
    Payment::factory()->for($order)->create([
        'amount' => 25000,
        'method' => PaymentMethod::Qris,
        'recorded_by' => $this->admin->id,
        'paid_at' => '2026-11-20',
    ]);

    $this->get(route('admin.orders.show', $order))
        ->assertInertia(fn (Assert $page) => $page
            ->component('admin/orders/show')
            ->has('payments', 1)
            ->where('payments.0.amount', 25000)
            ->where('payments.0.paidAt', '2026-11-20')
            ->where('payments.0.method', ['value' => 'qris', 'label' => 'QRIS'])
            ->where('payments.0.isVerified', false)
            ->where('payments.0.recordedBy', 'Admin Toko')
            ->has('paymentMethods', 4)
            ->has('paymentStatuses', 5));
});
