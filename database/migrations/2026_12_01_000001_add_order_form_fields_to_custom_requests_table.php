<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Isian formulir kertas "Bouquet Order Form" AweFlorist (doc/revisi/REVISI_FORM_CUSTOM.md).
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('custom_requests', function (Blueprint $table) {
            $table->string('card_message', 200)->nullable()->after('notes');
            $table->decimal('total_price', 12, 2)->nullable()->after('budget');
            $table->decimal('down_payment', 12, 2)->nullable()->after('total_price');
        });
    }

    public function down(): void
    {
        Schema::table('custom_requests', function (Blueprint $table) {
            $table->dropColumn(['card_message', 'total_price', 'down_payment']);
        });
    }
};
