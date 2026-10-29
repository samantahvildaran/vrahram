<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::table('agencies', function (Blueprint $table) {
            $table->unique('mobile', 'agencies_mobile_unique');
            $table->unique('email', 'agencies_email_unique');
        });
    }

    public function down(): void
    {
        Schema::table('agencies', function (Blueprint $table) {
            $table->dropUnique('agencies_mobile_unique');
            $table->dropUnique('agencies_email_unique');
        });
    }
};
