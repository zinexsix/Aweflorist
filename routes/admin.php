<?php

use App\Http\Controllers\Admin\CategoryController;
use App\Http\Controllers\Admin\CustomerController;
use App\Http\Controllers\Admin\CustomRequestController;
use App\Http\Controllers\Admin\CustomRequestConversionController;
use App\Http\Controllers\Admin\DashboardController;
use App\Http\Controllers\Admin\EventController;
use App\Http\Controllers\Admin\OrderController;
use App\Http\Controllers\Admin\OrderStatusController;
use App\Http\Controllers\Admin\PaymentController;
use App\Http\Controllers\Admin\ProductController;
use App\Http\Controllers\Admin\StockController;
use Illuminate\Support\Facades\Route;

Route::middleware(['auth', 'verified'])->prefix('admin')->name('admin.')->group(function () {
    // --- US-23 Suci: dashboard ---
    // Rute admin.dashboard ('/') sengaja didaftarkan di akhir grup (dibuat US-18); isinya di DashboardController.

    // --- US-19 Latif: produk ---
    Route::get('produk', [ProductController::class, 'index'])->name('products.index');
    Route::get('produk/tambah', [ProductController::class, 'create'])->name('products.create');
    Route::post('produk', [ProductController::class, 'store'])->name('products.store');
    Route::get('produk/{product}/ubah', [ProductController::class, 'edit'])->name('products.edit');
    Route::put('produk/{product}', [ProductController::class, 'update'])->name('products.update');
    Route::delete('produk/{product}', [ProductController::class, 'destroy'])->name('products.destroy');

    // --- US-20 Latif: kategori & acara ---
    Route::get('kategori', [CategoryController::class, 'index'])->name('categories.index');
    Route::post('kategori', [CategoryController::class, 'store'])->name('categories.store');
    Route::put('kategori/{category}', [CategoryController::class, 'update'])->name('categories.update');
    Route::delete('kategori/{category}', [CategoryController::class, 'destroy'])->name('categories.destroy');
    Route::get('acara', [EventController::class, 'index'])->name('events.index');
    Route::post('acara', [EventController::class, 'store'])->name('events.store');
    Route::put('acara/{event}', [EventController::class, 'update'])->name('events.update');
    Route::delete('acara/{event}', [EventController::class, 'destroy'])->name('events.destroy');

    // --- US-21 Suci: pesanan ---
    Route::get('pesanan', [OrderController::class, 'index'])->name('orders.index');
    Route::get('pesanan/{order}', [OrderController::class, 'show'])->name('orders.show');

    // --- US-22 Nabila: status pesanan ---
    Route::patch('pesanan/{order}/status', OrderStatusController::class)->name('orders.status');

    // --- US-26 Nabila: pembayaran ---
    Route::post('pesanan/{order}/pembayaran', [PaymentController::class, 'store'])->name('payments.store');
    Route::patch('pembayaran/{payment}/verifikasi', [PaymentController::class, 'verify'])->name('payments.verify');
    Route::patch('pesanan/{order}/status-pembayaran', [PaymentController::class, 'updateStatus'])->name('orders.payment-status');

    // --- US-24 Prety: permintaan custom ---
    Route::get('custom', [CustomRequestController::class, 'index'])->name('custom-requests.index');
    Route::get('custom/{customRequest}', [CustomRequestController::class, 'show'])->name('custom-requests.show');
    Route::patch('custom/{customRequest}/persetujuan', [CustomRequestController::class, 'approval'])->name('custom-requests.approval');

    // --- US-31 Latif: buket custom menjadi pesanan ---
    Route::post('custom/{customRequest}/pesanan', CustomRequestConversionController::class)->name('custom-requests.convert');

    // --- US-27 Nabila: pelanggan ---
    Route::get('pelanggan', [CustomerController::class, 'index'])->name('customers.index');
    Route::get('pelanggan/{customer}', [CustomerController::class, 'show'])->name('customers.show');

    // --- US-25 Prety: stok ---
    Route::get('stok', [StockController::class, 'index'])->name('stock.index');
    Route::post('produk/{product}/stok', [StockController::class, 'store'])->name('stock.store');

    Route::get('/', DashboardController::class)->name('dashboard');
});
