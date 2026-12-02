<?php

use App\Models\Category;
use App\Models\OrderItem;
use App\Models\Product;
use App\Models\User;
use Database\Seeders\CatalogSeeder;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Inertia\Testing\AssertableInertia as Assert;

beforeEach(function () {
    $this->actingAs(User::factory()->create());
});

test('tamu diarahkan ke halaman login saat membuka kelola produk', function () {
    $this->app['auth']->forgetGuards();

    $this->get(route('admin.products.index'))
        ->assertRedirect(route('login'));

    $this->get(route('admin.products.create'))
        ->assertRedirect(route('login'));
});

test('daftar produk bisa dicari dan difilter', function () {
    $this->seed(CatalogSeeder::class);

    $categoryId = Category::where('slug', 'buket-35rb')->value('id');
    Product::factory()->create([
        'name' => 'Buket Unik Alpha',
        'category_id' => $categoryId,
    ]);
    Product::factory()->inactive()->create([
        'name' => 'Buket Unik Beta',
        'category_id' => $categoryId,
    ]);

    $this->get(route('admin.products.index', ['q' => 'Alpha']))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('admin/products/index')
            ->where('products.total', 1)
            ->where('products.data.0.name', 'Buket Unik Alpha'));

    $this->get(route('admin.products.index', ['status' => 'nonaktif']))
        ->assertInertia(fn (Assert $page) => $page->where('products.total', 1));

    $this->get(route('admin.products.index', ['kategori' => (string) $categoryId]))
        ->assertInertia(fn (Assert $page) => $page->where('filters.kategori', (string) $categoryId));
});

test('admin dapat menambah produk dengan gambar dan produk tampil di katalog publik', function () {
    Storage::fake('public');
    $this->seed(CatalogSeeder::class);

    $this->post(route('admin.products.store'), [
        'name' => 'Buket Uji Admin',
        'slug' => '',
        'category_id' => Category::where('slug', 'buket-55rb')->value('id'),
        'description' => 'Buket uji dari panel admin.',
        'is_featured' => false,
        'is_active' => true,
        'occasions' => [],
        'image' => UploadedFile::fake()->image('buket-uji.jpg', 200, 200),
    ])->assertRedirect(route('admin.products.index'));

    $product = Product::where('slug', 'buket-uji-admin')->firstOrFail();
    expect($product->category->slug)->toBe('buket-55rb')
        ->and((int) $product->price)->toBe(55000);
    expect($product->image_path)->toStartWith('/storage/products/');
    Storage::disk('public')->assertExists(Str::after($product->image_path, '/storage/'));

    $this->get(route('catalog.index'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('public/catalog')
            ->where(
                'products',
                fn ($products) => $products->contains(fn (array $product) => $product['slug'] === 'buket-uji-admin'),
            ));
});

test('admin mengganti nama buket; harga tetap mengikuti kategori dan harga kiriman diabaikan', function () {
    $this->seed(CatalogSeeder::class);
    $product = Product::where('slug', 'buket-50rb-01')->firstOrFail();

    $this->put(route('admin.products.update', $product), [
        'name' => 'Buket Mawar Pink',
        'slug' => $product->slug,
        'category_id' => $product->category_id,
        'description' => $product->description,
        'price' => 120000,
        'is_active' => true,
    ])->assertRedirect()->assertSessionHasNoErrors();

    $product->refresh();

    expect($product->name)->toBe('Buket Mawar Pink')
        ->and($product->category->slug)->toBe('buket-50rb')
        ->and((int) $product->price)->toBe(50000);
});

test('pindah kategori mengubah harga produk', function () {
    $this->seed(CatalogSeeder::class);
    $product = Product::where('slug', 'buket-50rb-01')->firstOrFail();

    $this->put(route('admin.products.update', $product), [
        'name' => $product->name,
        'slug' => $product->slug,
        'category_id' => Category::where('slug', 'buket-150rb')->value('id'),
        'description' => $product->description,
        'is_active' => true,
    ])->assertRedirect();

    expect((int) $product->fresh()->price)->toBe(150000);
});

test('menjalankan seeder ulang tidak menimpa nama buket yang diganti admin', function () {
    $this->seed(CatalogSeeder::class);
    Product::where('slug', 'buket-50rb-01')->update(['name' => 'Buket Mawar Pink']);

    $this->seed(CatalogSeeder::class);

    expect(Product::where('slug', 'buket-50rb-01')->value('name'))->toBe('Buket Mawar Pink');
});

test('produk yang pernah dipesan hanya dinonaktifkan dan snapshot pesanan tetap utuh', function () {
    $product = Product::factory()->create(['name' => 'Buket Lama']);
    $item = OrderItem::factory()->create([
        'product_id' => $product->id,
        'product_name_snapshot' => 'Buket Snapshot Lama',
        'unit_price_snapshot' => 75000,
    ]);

    $this->delete(route('admin.products.destroy', $product))->assertRedirect();

    expect($product->fresh()->is_active)->toBeFalse();
    expect($item->fresh()->product_name_snapshot)->toBe('Buket Snapshot Lama');
});

test('produk baru-benar terhapus beserta gambar unggahannya', function () {
    Storage::fake('public');
    $this->seed(CatalogSeeder::class);

    $this->post(route('admin.products.store'), [
        'name' => 'Buket Segera Dihapus',
        'slug' => 'buket-segera-dihapus',
        'category_id' => Category::where('slug', 'harga-premium')->value('id'),
        'description' => 'Produk uji hapus.',
        'price' => null,
        'is_active' => true,
        'occasions' => [],
        'image' => UploadedFile::fake()->image('hapus.jpg'),
    ])->assertRedirect();

    $product = Product::where('slug', 'buket-segera-dihapus')->firstOrFail();
    $imagePath = Str::after($product->image_path, '/storage/');

    $this->delete(route('admin.products.destroy', $product))->assertRedirect();

    expect(Product::whereKey($product->id)->exists())->toBeFalse();
    Storage::disk('public')->assertMissing($imagePath);
});

test('validasi menolak slug ganda dan file bukan gambar', function () {
    $this->seed(CatalogSeeder::class);
    $existing = Product::factory()->create(['slug' => 'buket-sudah-ada']);

    $this->post(route('admin.products.store'), [
        'name' => 'Buket Baru',
        'slug' => $existing->slug,
        'category_id' => $existing->category_id,
        'description' => 'Deskripsi produk.',
        'price' => 50000,
        'is_active' => true,
    ])->assertSessionHasErrors('slug');

    $this->post(route('admin.products.store'), [
        'name' => 'Buket File Salah',
        'category_id' => $existing->category_id,
        'description' => 'Deskripsi produk.',
        'price' => 50000,
        'is_active' => true,
        'image' => UploadedFile::fake()->create('dokumen.txt', 10, 'text/plain'),
    ])->assertSessionHasErrors('image');
});

test('seeder tidak menghapus produk buatan admin', function () {
    $this->seed(CatalogSeeder::class);
    $product = Product::factory()->create([
        'name' => 'Buket Buatan Admin',
        'slug' => 'buket-buatan-admin',
    ]);

    $this->seed(CatalogSeeder::class);

    expect(Product::whereKey($product->id)->exists())->toBeTrue();
});
