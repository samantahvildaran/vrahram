<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void {
        Schema::table('products', function (Blueprint $table) {
            $table->unsignedBigInteger('price')->default(0)->after('description');
            $table->unsignedInteger('stock_quantity')->default(0)->after('price');
            $table->boolean('is_sellable')->default(false)->after('stock_quantity')->index();
        });
        Schema::create('orders', function (Blueprint $table) {
            $table->id(); $table->foreignId('customer_id')->constrained('vrahram_customers')->restrictOnDelete();
            $table->string('order_number', 32)->unique(); $table->string('status', 20)->default('pending')->index();
            $table->string('payment_status', 20)->default('unpaid')->index(); $table->unsignedBigInteger('subtotal'); $table->unsignedBigInteger('total');
            $table->string('recipient_name'); $table->string('recipient_mobile', 20); $table->text('shipping_address'); $table->text('notes')->nullable();
            $table->timestamp('paid_at')->nullable(); $table->timestamps();
        });
        Schema::create('order_items', function (Blueprint $table) {
            $table->id(); $table->foreignId('order_id')->constrained()->cascadeOnDelete(); $table->foreignId('product_id')->constrained()->restrictOnDelete();
            $table->string('product_name'); $table->string('product_sku', 64); $table->unsignedBigInteger('unit_price'); $table->unsignedInteger('quantity'); $table->unsignedBigInteger('line_total'); $table->timestamps();
        });
        Schema::create('payments', function (Blueprint $table) {
            $table->id(); $table->foreignId('order_id')->constrained()->cascadeOnDelete(); $table->string('provider', 30)->default('mellat');
            $table->string('status', 20)->default('initiated')->index(); $table->unsignedBigInteger('amount'); $table->unsignedBigInteger('bank_order_id')->unique();
            $table->string('ref_id', 100)->nullable()->index(); $table->string('sale_reference_id', 100)->nullable(); $table->string('res_code', 20)->nullable();
            $table->string('card_holder_pan', 32)->nullable(); $table->json('raw_response')->nullable(); $table->timestamp('paid_at')->nullable(); $table->timestamps();
        });
    }
    public function down(): void {
        Schema::dropIfExists('payments'); Schema::dropIfExists('order_items'); Schema::dropIfExists('orders');
        Schema::table('products', fn (Blueprint $table) => $table->dropColumn(['price', 'stock_quantity', 'is_sellable']));
    }
};
