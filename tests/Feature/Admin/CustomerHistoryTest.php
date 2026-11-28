<?php

use App\Enums\OrderStatus;
use App\Models\Customer;
use App\Models\CustomRequest;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Product;
use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;

beforeEach(function () {
    $this->actingAs(User::factory()->create());
});

test('tamu diarahkan ke halaman login saat membuka pelanggan', function () {
    $customer = Customer::factory()->create();
    $this->app['auth']->forgetGuards();

    $this->get(route('admin.customers.index'))->assertRedirect(route('login'));
    $this->get(route('admin.customers.show', $customer))->assertRedirect(route('login'));
});

test('daftar pelanggan menampilkan jumlah pesanan, total belanja tanpa pesanan batal, dan pesanan terakhir', function () {
    $customer = Customer::factory()->create(['name' => 'Rina']);
    Order::factory()->for($customer)->create(['total_amount' => 100000, 'created_at' => now()->subDays(3)]);
    $last = Order::factory()->for($customer)->create(['total_amount' => 50000, 'created_at' => now()->subDay()]);
    Order::factory()->for($customer)->create([
        'total_amount' => 999000,
        'order_status' => OrderStatus::Dibatalkan,
        'created_at' => now()->subDays(5),
    ]);

    $this->get(route('admin.customers.index'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('admin/customers/index')
            ->where('customers.total', 1)
            ->where('customers.data.0.name', 'Rina')
            ->where('customers.data.0.ordersCount', 3)
            ->where('customers.data.0.ordersTotal', 150000)
            ->where('customers.data.0.lastOrderAt', $last->created_at->toIso8601String()));
});

test('pelanggan bisa dicari dengan nama dan nomor HP format 08 maupun 62', function () {
    Customer::factory()->create(['name' => 'Sinta Dewi', 'phone' => '6281234567890']);
    Customer::factory()->create(['name' => 'Budi', 'phone' => '6285511112222']);

    foreach (['Sinta', '0812-3456-7890', '6281234567890'] as $q) {
        $this->get(route('admin.customers.index', ['q' => $q]))
            ->assertInertia(fn (Assert $page) => $page
                ->where('customers.total', 1)
                ->where('customers.data.0.name', 'Sinta Dewi'));
    }
});

test('detail pelanggan berisi semua pesanan dengan nama snapshot dan permintaan custom', function () {
    $customer = Customer::factory()->create();
    $product = Product::factory()->create(['name' => 'Nama Produk Baru']);
    $order = Order::factory()->for($customer)->create();
    OrderItem::factory()->for($order)->create([
        'product_id' => $product->id,
        'product_name_snapshot' => 'Nama Saat Dipesan',
        'quantity' => 2,
    ]);
    $product->update(['is_active' => false]);
    $custom = CustomRequest::factory()->for($customer)->create();
    Order::factory()->create(); // pesanan pelanggan lain tidak ikut

    $this->get(route('admin.customers.show', $customer))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('admin/customers/show')
            ->where('customer.phone', $customer->phone)
            ->has('customer.orders', 1)
            ->where('customer.orders.0.orderNumber', $order->order_number)
            ->where('customer.orders.0.itemsSummary', 'Nama Saat Dipesan × 2')
            ->has('customer.customRequests', 1)
            ->where('customer.customRequests.0.requestNumber', $custom->request_number)
            ->where('customer.customRequests.0.approvalStatus', 'menunggu'));
});

test('pelanggan yang tidak ada menghasilkan 404', function () {
    $this->get(route('admin.customers.show', 999999))->assertNotFound();
});
