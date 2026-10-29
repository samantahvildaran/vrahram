<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void {
        Schema::create('agencies', function(Blueprint $t){$t->id();$t->string('code',32)->unique();$t->string('name');$t->string('mobile',20)->nullable()->index();$t->string('email')->nullable()->index();$t->string('status',20)->default('active')->index();$t->json('address')->nullable();$t->timestamps();$t->softDeletes();});
        Schema::create('users', function(Blueprint $t){$t->id();$t->foreignId('agency_id')->nullable()->constrained()->nullOnDelete();$t->string('username')->nullable()->unique();$t->string('mobile',20)->unique();$t->string('password');$t->string('name');$t->string('email')->nullable()->unique();$t->string('avatar')->nullable();$t->boolean('has_password')->default(true);$t->boolean('is_admin')->default(false);$t->unsignedInteger('notifications_count')->default(0);$t->unsignedInteger('inbox_count')->default(0);$t->timestamp('last_login')->nullable();$t->rememberToken();$t->timestamps();$t->index(['agency_id','id']);});
        Schema::create('access_roles', function(Blueprint $t){$t->id();$t->string('slug')->unique();$t->string('name');$t->timestamps();});
        Schema::create('access_permissions', function(Blueprint $t){$t->id();$t->string('key')->unique();$t->string('name');$t->timestamps();});
        Schema::create('access_permission_role', function(Blueprint $t){$t->foreignId('access_role_id')->constrained('access_roles')->cascadeOnDelete();$t->foreignId('access_permission_id')->constrained('access_permissions')->cascadeOnDelete();$t->primary(['access_role_id','access_permission_id']);});
        Schema::create('access_role_user', function(Blueprint $t){$t->foreignId('access_role_id')->constrained('access_roles')->cascadeOnDelete();$t->foreignId('user_id')->constrained()->cascadeOnDelete();$t->primary(['access_role_id','user_id']);});
        Schema::create('personal_access_tokens', function(Blueprint $t){$t->id();$t->morphs('tokenable');$t->text('name');$t->string('token',64)->unique();$t->text('abilities')->nullable();$t->timestamp('last_used_at')->nullable();$t->timestamp('expires_at')->nullable()->index();$t->timestamps();});
    }
    public function down(): void { Schema::dropIfExists('personal_access_tokens');Schema::dropIfExists('access_role_user');Schema::dropIfExists('access_permission_role');Schema::dropIfExists('access_permissions');Schema::dropIfExists('access_roles');Schema::dropIfExists('users');Schema::dropIfExists('agencies'); }
};
