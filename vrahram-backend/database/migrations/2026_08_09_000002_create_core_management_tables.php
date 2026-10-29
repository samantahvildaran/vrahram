<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void {
        Schema::create('product_categories',function(Blueprint $t){$t->id();$t->foreignId('parent_id')->nullable()->constrained('product_categories')->nullOnDelete();$t->string('name');$t->string('slug')->unique();$t->string('status',20)->default('active')->index();$t->unsignedInteger('sort_order')->default(0);$t->timestamps();$t->softDeletes();$t->index(['parent_id','status','sort_order']);});
        Schema::create('products',function(Blueprint $t){$t->id();$t->foreignId('product_category_id')->nullable()->constrained()->nullOnDelete();$t->string('sku',64)->unique();$t->string('name');$t->text('description')->nullable();$t->json('attributes')->nullable();$t->string('status',20)->default('active')->index();$t->timestamps();$t->softDeletes();$t->index(['product_category_id','status']);});
        Schema::create('vrahram_customers',function(Blueprint $t){$t->id();$t->string('name');$t->string('mobile',20)->nullable()->unique();$t->string('email')->nullable()->unique();$t->string('status',20)->default('active')->index();$t->timestamps();$t->softDeletes();});
    }
    public function down(): void {Schema::dropIfExists('vrahram_customers');Schema::dropIfExists('products');Schema::dropIfExists('product_categories');}
};
