<?php

use App\Enums\CustomRequestApproval;
use App\Enums\OrderStatus;
use App\Enums\PaymentStatus;
use App\Models\Category;
use App\Models\Customer;
use App\Models\CustomRequest;
use App\Models\Event;
use App\Models\Order;
use App\Models\Payment;
use App\Models\Product;
use App\Models\User;
use Illuminate\Routing\Route as RoutingRoute;
use Illuminate\Support\Facades\Route;
use Inertia\Testing\AssertableInertia as Assert;

/**
 * Pengujian alur admin ujung-ke-ujung (US-28): akses tamu di semua rute admin,
 * alur pesanan sampai Lunas, dan alur buket custom sampai Disetujui.
 */
test('tamu ditolak di setiap rute admin', function () {
    $order = Order::factory()->create();
    $parameters = [
        'product' => Product::factory()->create()->id,
        'category' => Category::factory()->create()->id,
        'event' => Event::factory()->create()->id,
        'order' => $order->order_number,
        'payment' => Payment::factory()->for($order)->create()->id,
        'customRequest' => CustomRequest::factory()->create()->request_number,
        'customer' => $order->customer_id,
    ];

    $routes = collect(Route::getRoutes()->getRoutes())
        ->filter(fn (RoutingRoute $route) => str_starts_with((string) $route->getName(), 'admin.'));

    // Semua story Sprint 3 terdaftar; angka naik bila ada rute admin baru.
    expect($routes->count())->toBeGreaterThanOrEqual(28);

    foreach ($routes as $route) {
        $method = collect($route->methods())->first(fn (string $method) => $method !== 'HEAD');
        $url = route($route->getName(), array_intersect_key($parameters, array_flip($route->parameterNames())));

        $this->call($method, $url)->assertRedirect(route('login'));
    }

    expect($order->fresh()->order_status)->toBe(OrderStatus::MenungguKonfirmasi)
        ->and(Payment::count())->toBe(1);
});

test('alur pesanan: pelanggan memesan, admin konfirmasi dan catat pembayaran sampai lunas', function () {
    $product = Product::factory()->create(['name' => 'Buket Mawar Merah', 'slug' => 'buket-mawar-merah', 'price' => 150000]);

    // 1. Pelanggan memesan lewat formulir publik.
    $this->post(route('orders.store', $product->slug), [
        'name' => 'Nabila',
        'phone' => '0812-3456-7890',
        'quantity' => 2,
        'needed_at' => now()->addDays(3)->toDateString(),
    ])->assertRedirect();

    $order = Order::sole();

    // 2. Admin login lalu melihat pesanan di tindak lanjut dashboard.
    $this->actingAs(User::factory()->create());

    $this->get(route('admin.dashboard'))
        ->assertInertia(fn (Assert $page) => $page
            ->component('admin/dashboard')
            ->where('stats.needsFollowUp', 1)
            ->where('followUps.0.orderNumber', $order->order_number));

    // 3. Admin membuka detail pesanan.
    $this->get(route('admin.orders.show', $order))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->where('order.items.0.name', 'Buket Mawar Merah')
            ->where('order.totalAmount', 300000)
            ->has('payments', 0));

    // 4. Ubah status menjadi Dikonfirmasi.
    $this->patch(route('admin.orders.status', $order), ['order_status' => 'dikonfirmasi'])
        ->assertSessionHasNoErrors();

    // 5. Catat pembayaran: status pembayaran belum berubah.
    $this->post(route('admin.payments.store', $order), [
        'amount' => 300000,
        'paid_at' => now()->toDateString(),
        'method' => 'transfer',
    ])->assertSessionHasNoErrors();

    $payment = $order->payments()->sole();
    expect($order->fresh()->payment_status)->toBe(PaymentStatus::BelumDibayar);

    // 6. Verifikasi pembayaran, lalu admin menetapkan status Lunas.
    $this->patch(route('admin.payments.verify', $payment))->assertSessionHasNoErrors();
    $this->patch(route('admin.orders.payment-status', $order), ['payment_status' => 'lunas'])
        ->assertSessionHasNoErrors();

    $order->refresh();
    expect($order->order_status)->toBe(OrderStatus::Dikonfirmasi)
        ->and($order->payment_status)->toBe(PaymentStatus::Lunas)
        ->and($payment->fresh()->is_verified)->toBeTrue();

    // 7. Pesanan hilang dari tindak lanjut dan tercatat di riwayat pelanggan.
    $this->get(route('admin.dashboard'))
        ->assertInertia(fn (Assert $page) => $page
            ->where('stats.needsFollowUp', 0)
            ->where('stats.unpaid', 0)
            ->has('followUps', 0));

    $this->get(route('admin.orders.index', ['tindak_lanjut' => 1]))
        ->assertInertia(fn (Assert $page) => $page->where('orders.total', 0));

    $this->get(route('admin.customers.show', Customer::sole()))
        ->assertInertia(fn (Assert $page) => $page
            ->where('customer.orders.0.orderNumber', $order->order_number)
            ->where('customer.orders.0.paymentStatus.label', 'Lunas'));
});

test('alur buket custom: pelanggan mengirim, admin menyetujui, konfirmasi pelanggan menampilkan Disetujui', function () {
    // 1. Pelanggan mengirim permintaan buket custom.
    $response = $this->post(route('custom.store'), [
        'name' => 'Prety',
        'phone' => '0812-3456-7890',
        'bouquet_type' => 'Wisuda',
        'budget' => 250000,
        'theme_color' => 'Biru pastel',
        'needed_at' => now()->addDays(5)->toDateString(),
        'notes' => 'Tema wisuda',
    ]);

    $confirmationUrl = confirmationLinkFrom(whatsappMessageFrom($response));
    $customRequest = CustomRequest::sole();

    $this->get($confirmationUrl)
        ->assertInertia(fn (Assert $page) => $page
            ->where('customRequest.approvalLabel', 'Menunggu persetujuan admin'));

    // 2. Admin melihatnya di dashboard dan daftar menunggu, lalu menyetujui.
    $this->actingAs(User::factory()->create());

    $this->get(route('admin.dashboard'))
        ->assertInertia(fn (Assert $page) => $page->where('stats.customPending', 1));

    $this->get(route('admin.custom-requests.index', ['persetujuan' => 'menunggu']))
        ->assertInertia(fn (Assert $page) => $page
            ->where('requests.total', 1)
            ->where('requests.data.0.requestNumber', $customRequest->request_number));

    $this->patch(route('admin.custom-requests.approval', $customRequest), [
        'approval_status' => 'disetujui',
        'approval_note' => 'Harga disepakati di WhatsApp.',
        'total_price' => 250000,
    ])->assertSessionHasNoErrors();

    expect($customRequest->fresh()->approval_status)->toBe(CustomRequestApproval::Disetujui);

    // 3. Halaman konfirmasi pelanggan menampilkan status barunya.
    auth()->logout();

    $this->get($confirmationUrl)
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('public/custom-confirmation')
            ->where('customRequest.approvalLabel', 'Disetujui'));
});
