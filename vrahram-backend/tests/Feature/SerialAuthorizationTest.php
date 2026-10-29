<?php

namespace Tests\Feature;

use App\Models\AccessPermission;
use App\Models\AccessRole;
use App\Models\Agency;
use App\Models\Serial;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Laravel\Sanctum\Sanctum;
use PHPUnit\Framework\Attributes\Test;
use Tests\TestCase;

class SerialAuthorizationTest extends TestCase
{
    use RefreshDatabase;

    #[Test]
    public function unauthenticated_and_unpermitted_requests_are_rejected(): void
    {
        $this->getJson('/api/vrahram/serials')->assertUnauthorized();

        Sanctum::actingAs($this->user());
        $this->getJson('/api/vrahram/serials')->assertForbidden();
        $this->getJson('/api/vrahram/products')->assertForbidden();
    }

    #[Test]
    public function super_admin_bypasses_permissions_and_admin_requires_an_assigned_permission(): void
    {
        $serial = $this->serialFor($this->agency('AG-ONE'));

        $superAdmin = $this->user();
        $this->assignRole($superAdmin, 'super_admin');
        Sanctum::actingAs($superAdmin);
        $this->getJson('/api/vrahram/serials/'.$serial->id)->assertOk();

        $admin = $this->user();
        $this->assignRole($admin, 'admin', ['serials.view']);
        Sanctum::actingAs($admin);
        $this->getJson('/api/vrahram/serials/'.$serial->id)->assertOk();
    }

    #[Test]
    public function agency_users_are_scoped_server_side_and_cannot_read_another_agencys_serial(): void
    {
        $ownAgency = $this->agency('AG-OWN');
        $otherSerial = $this->serialFor($this->agency('AG-OTHER'));
        $ownSerial = $this->serialFor($ownAgency);
        $agencyUser = $this->user($ownAgency->id);
        $this->assignRole($agencyUser, 'agency', ['serials.view']);
        Sanctum::actingAs($agencyUser);

        $this->getJson('/api/vrahram/serials')
            ->assertOk()
            ->assertJsonPath('data.data.0.id', $ownSerial->id)
            ->assertJsonMissingPath('data.data.1.id');
        $this->getJson('/api/vrahram/serials/'.$ownSerial->id)->assertOk();
        $this->getJson('/api/vrahram/serials/'.$otherSerial->id)->assertNotFound();
    }

    #[Test]
    public function support_users_need_the_explicit_serial_permission(): void
    {
        $serial = $this->serialFor($this->agency('AG-SUPPORT'));
        $support = $this->user();
        $this->assignRole($support, 'support');
        Sanctum::actingAs($support);
        $this->getJson('/api/vrahram/serials/'.$serial->id)->assertForbidden();

        $this->assignRole($support, 'support', ['serials.view']);
        $this->getJson('/api/vrahram/serials/'.$serial->id)->assertOk();
    }

    private function agency(string $code): Agency
    {
        return Agency::create(['code' => $code, 'name' => $code]);
    }

    private function user(?int $agencyId = null): User
    {
        return User::create([
            'mobile' => '09'.str_pad((string) random_int(1, 999999999), 9, '0', STR_PAD_LEFT),
            'name' => 'Authorization Test User',
            'password' => bcrypt('password'),
            'agency_id' => $agencyId,
        ]);
    }

    private function assignRole(User $user, string $roleSlug, array $permissionKeys = []): void
    {
        $role = AccessRole::firstOrCreate(['slug' => $roleSlug], ['name' => $roleSlug]);
        $user->roles()->syncWithoutDetaching([$role->id]);

        foreach ($permissionKeys as $key) {
            $permission = AccessPermission::firstOrCreate(['key' => $key], ['name' => $key]);
            $role->permissions()->syncWithoutDetaching([$permission->id]);
        }
    }

    private function serialFor(Agency $agency): Serial
    {
        $categoryId = DB::table('product_categories')->insertGetId([
            'name' => 'Test Category',
            'slug' => 'test-category-'.str()->random(12),
            'status' => 'active',
            'created_at' => now(),
            'updated_at' => now(),
        ]);
        $productId = DB::table('products')->insertGetId([
            'product_category_id' => $categoryId,
            'sku' => 'SKU-'.str()->upper(str()->random(16)),
            'name' => 'Test Product',
            'status' => 'active',
            'created_at' => now(),
            'updated_at' => now(),
        ]);
        $batchId = DB::table('production_batches')->insertGetId([
            'product_id' => $productId,
            'agency_id' => $agency->id,
            'code' => 'BATCH-'.str()->upper(str()->random(16)),
            'planned_quantity' => 1,
            'status' => 'generated',
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        return Serial::create([
            'production_batch_id' => $batchId,
            'product_id' => $productId,
            'agency_id' => $agency->id,
            'serial_number' => 'VR-'.str()->upper(str()->random(20)),
            'verification_token_hash' => hash('sha256', str()->random(64)),
        ]);
    }
}
