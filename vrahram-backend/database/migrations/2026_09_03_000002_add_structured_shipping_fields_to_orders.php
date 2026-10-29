<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::table('orders', function (Blueprint $table) {
            $table->string('shipping_province', 100)->nullable()->after('recipient_mobile');
            $table->string('shipping_city', 100)->nullable()->after('shipping_province');
            $table->string('shipping_postal_code', 10)->nullable()->after('shipping_city');
            $table->string('shipping_plaque', 20)->nullable()->after('shipping_address');
            $table->string('shipping_unit', 20)->nullable()->after('shipping_plaque');
        });
    }

    public function down(): void
    {
        Schema::table('orders', fn (Blueprint $table) => $table->dropColumn([
            'shipping_province', 'shipping_city', 'shipping_postal_code', 'shipping_plaque', 'shipping_unit',
        ]));
    }
};
