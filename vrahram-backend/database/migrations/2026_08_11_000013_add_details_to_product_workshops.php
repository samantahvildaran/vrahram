<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('product_workshops', function (Blueprint $table) {
            $table->text('address')->nullable()->after('name');
            $table->string('contact_phone', 30)->nullable()->after('address');
            $table->string('manager_name')->nullable()->after('contact_phone');
            $table->string('code', 64)->nullable()->change();
        });
    }

    public function down(): void
    {
        Schema::table('product_workshops', function (Blueprint $table) {
            $table->dropColumn(['address', 'contact_phone', 'manager_name']);
            $table->string('code', 64)->nullable(false)->change();
        });
    }
};
