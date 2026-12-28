<?php

use App\Enums\CustomRequestApproval;
use App\Enums\OrderStatus;
use App\Enums\PaymentStatus;
use App\Models\CustomRequest;
use App\Models\Order;
use App\Models\OrderStatusHistory;
use App\Models\Payment;
use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;

test('alur rilis custom: dari permintaan pelanggan sampai selesai dan keluar dari tindak lanjut', function () {
    $admin = User::factory()->create(['name' => 'Admin Rilis']);

    $this->app['auth']->forgetGuards();

    $this->post(route('custom.store'), [
        'name' => 'Suci',
        'phone' => '0812-3456-7890',
        'bouquet_type' => 'Wisuda',
        'budget' => 250000,
        'theme_color' => 'Merah muda',
        'needed_at' => now()->addDays(5)->toDateString(),
        'notes' => 'Pita warna emas.',
        'card_message' => 'Selamat wisuda!',
    ])->assertRedirect();

    $customRequest = CustomRequest::sole();
    expect($customRequest->approval_status)->toBe(CustomRequestApproval::Menunggu)
        ->and($customRequest->customer->name)->toBe('Suci');

    $this->actingAs($admin);

    $this->patch(route('admin.custom-requests.approval', $customRequest), [
        'approval_status' => 'disetujui',
        'approval_note' => 'Harga disepakati.',
        'total_price' => 180000,
        'down_payment' => 60000,
    ])->assertSessionHasNoErrors();

    expect($customRequest->fresh()->approval_status)->toBe(CustomRequestApproval::Disetujui);

    $conversionResponse = $this->post(route('admin.custom-requests.convert', $customRequest));

    $order = Order::query()->with('items')->sole();
    $conversionResponse->assertRedirect(route('admin.orders.show', $order))
        ->assertSessionHas('success', 'Permintaan dijadikan pesanan '.$order->order_number.'.');

    expect($order->customer_id)->toBe($customRequest->customer_id)
        ->and($order->order_status)->toBe(OrderStatus::Dikonfirmasi)
        ->and($order->payment_status)->toBe(PaymentStatus::BelumDibayar)
        ->and((int) $order->total_amount)->toBe(180000)
        ->and($order->items)->toHaveCount(1)
        ->and($customRequest->fresh()->order_id)->toBe($order->id)
        ->and(Order::query()->needsFollowUp()->pluck('id')->all())->toBe([$order->id]);

    $initialHistory = OrderStatusHistory::query()->where('order_id', $order->id)->sole();
    expect($initialHistory->from_status)->toBeNull()
        ->and($initialHistory->to_status)->toBe(OrderStatus::Dikonfirmasi)
        ->and($initialHistory->changed_by)->toBe($admin->id);

    $this->post(route('admin.payments.store', $order), [
        'amount' => 180000,
        'paid_at' => now()->toDateString(),
        'method' => 'transfer',
        'notes' => 'Pelunasan pesanan.',
    ])->assertSessionHasNoErrors();

    $payment = Payment::query()->sole();
    $this->patch(route('admin.payments.verify', $payment))->assertSessionHasNoErrors();
    $this->patch(route('admin.orders.payment-status', $order), [
        'payment_status' => 'lunas',
    ])->assertSessionHasNoErrors();
    $this->patch(route('admin.orders.status', $order), [
        'order_status' => 'selesai',
        'note' => 'Pesanan sudah diserahkan.',
    ])->assertSessionHasNoErrors();

    $order->refresh();
    $payment->refresh();
    $completionHistory = OrderStatusHistory::query()
        ->where('order_id', $order->id)
        ->where('to_status', OrderStatus::Selesai)
        ->sole();

    expect($order->order_status)->toBe(OrderStatus::Selesai)
        ->and($order->payment_status)->toBe(PaymentStatus::Lunas)
        ->and((int) $payment->amount)->toBe(180000)
        ->and($payment->is_verified)->toBeTrue()
        ->and($payment->verified_at)->not->toBeNull()
        ->and($order->statusHistories()->count())->toBe(2)
        ->and($completionHistory->from_status)->toBe(OrderStatus::Dikonfirmasi)
        ->and($completionHistory->note)->toBe('Pesanan sudah diserahkan.')
        ->and(Order::query()->needsFollowUp()->count())->toBe(0);

    $this->get(route('admin.dashboard'))
        ->assertInertia(fn (Assert $page) => $page
            ->where('stats.needsFollowUp', 0)
            ->has('followUps', 0));

    $this->get(route('admin.orders.index', ['tindak_lanjut' => 1]))
        ->assertInertia(fn (Assert $page) => $page->where('orders.total', 0));
});
