<?php

use Database\Seeders\CatalogSeeder;
use Inertia\Testing\AssertableInertia as Assert;

test('landing page renders the public home component', function () {
    $this->get(route('home'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->component('public/home'));
});

test('unknown page shows an Indonesian 404 with a link to the home page', function () {
    $this->withoutVite();

    $this->get('/halaman-yang-tidak-ada')
        ->assertNotFound()
        ->assertSee('Halaman tidak ditemukan')
        ->assertSee('Kembali ke beranda')
        ->assertSee('href="'.route('home').'"', false);
});

test('default Laravel error labels are translated to Indonesian', function () {
    expect(__('Not Found'))->toBe('Halaman tidak ditemukan.')
        ->and(__('Forbidden'))->toBe('Akses ditolak.')
        ->and(__('Page Expired'))->toBe('Halaman kedaluwarsa.')
        ->and(__('Too Many Requests'))->toBe('Terlalu banyak permintaan.')
        ->and(__('Server Error'))->toBe('Terjadi kesalahan pada server.')
        ->and(__('Service Unavailable'))->toBe('Layanan tidak tersedia.');
});

test('catalog page is accessible without login', function () {
    $this->get(route('catalog.index'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->component('public/catalog'));
});

test('product detail page receives the product', function () {
    $this->seed(CatalogSeeder::class);

    $this->get(route('catalog.show', 'buket-50rb-01'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('public/product-detail')
            ->where('product.slug', 'buket-50rb-01'));
});

test('product detail rejects invalid slugs', function () {
    $this->get('/katalog/Bukan_Slug!')->assertNotFound();
});

test('info page is accessible without login', function () {
    $this->get(route('info'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->component('public/info'));
});

test('custom bouquet form page is accessible without login', function () {
    $this->get(route('custom'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->component('public/custom-bouquet'));
});
