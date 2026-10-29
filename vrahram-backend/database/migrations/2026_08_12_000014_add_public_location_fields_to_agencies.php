<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::table('agencies', function (Blueprint $table) {
            $table->string('province', 100)->nullable()->after('name')->index();
            $table->string('city', 100)->nullable()->after('province')->index();
            $table->string('phone', 32)->nullable()->after('mobile');
        });
    }

    public function down(): void
    {
        Schema::table('agencies', function (Blueprint $table) {
            $table->dropIndex(['province']);
            $table->dropIndex(['city']);
            $table->dropColumn(['province', 'city', 'phone']);
        });
    }
};
