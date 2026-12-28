<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Kategori harga tetap (doc/revisi/REVISI_FORM_CUSTOM.md §7.3): harga kategori
 * menentukan harga semua produk di dalamnya. Null = harga dikonfirmasi admin.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('categories', function (Blueprint $table) {
            $table->decimal('price', 12, 2)->nullable()->after('description');
            $table->boolean('price_from')->default(false)->after('price');
        });
    }

    public function down(): void
    {
        Schema::table('categories', function (Blueprint $table) {
            $table->dropColumn(['price', 'price_from']);
        });
    }
};
