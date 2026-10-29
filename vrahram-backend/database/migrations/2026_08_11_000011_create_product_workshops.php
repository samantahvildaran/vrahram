<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('product_workshops', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('code', 64)->unique();
            $table->string('status', 20)->default('active')->index();
            $table->timestamps();
        });
        Schema::table('products', function (Blueprint $table) {
            $table->foreignId('product_workshop_id')->nullable()->after('product_category_id')->constrained('product_workshops')->nullOnDelete();
            $table->index(['product_workshop_id','status']);
        });
    }

    public function down(): void
    {
        Schema::table('products', function (Blueprint $table) {
            $table->dropForeign(['product_workshop_id']);
            $table->dropIndex(['product_workshop_id','status']);
            $table->dropColumn('product_workshop_id');
        });
        Schema::dropIfExists('product_workshops');
    }
};
