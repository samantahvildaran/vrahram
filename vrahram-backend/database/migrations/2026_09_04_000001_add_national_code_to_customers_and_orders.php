<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
  public function up(): void
  {
    Schema::table('vrahram_customers', function (Blueprint $table) {
      $table
        ->char('national_code_hash', 64)
        ->nullable()
        ->unique()
        ->after('mobile');

      $table
        ->text('national_code_encrypted')
        ->nullable()
        ->after('national_code_hash');
    });

    Schema::table('orders', function (Blueprint $table) {
      $table
        ->text('buyer_national_code_encrypted')
        ->nullable()
        ->after('recipient_mobile');
    });
  }

  public function down(): void
  {
    Schema::table('orders', function (Blueprint $table) {
      $table->dropColumn('buyer_national_code_encrypted');
    });

    Schema::table('vrahram_customers', function (Blueprint $table) {
      $table->dropUnique(
        'vrahram_customers_national_code_hash_unique',
      );

      $table->dropColumn([
        'national_code_hash',
        'national_code_encrypted',
      ]);
    });
  }
};