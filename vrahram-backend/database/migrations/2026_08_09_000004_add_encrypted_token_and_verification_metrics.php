<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void {
        Schema::table('serials', function (Blueprint $table) {
            $table->text('verification_token_ciphertext')->nullable()->after('verification_token_hash');
            $table->unsignedBigInteger('verification_count')->default(0)->after('status');
            $table->timestamp('last_verified_at')->nullable()->after('verification_count')->index();
        });
    }
    public function down(): void {
        Schema::table('serials', function (Blueprint $table) {
            $table->dropIndex(['last_verified_at']);
            $table->dropColumn(['verification_token_ciphertext','verification_count','last_verified_at']);
        });
    }
};
