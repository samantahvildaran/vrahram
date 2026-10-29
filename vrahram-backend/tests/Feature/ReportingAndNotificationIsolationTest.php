<?php

namespace Tests\Feature;

use App\Models\AccessPermission;
use App\Models\AccessRole;
use App\Models\Agency;
use App\Models\ProductionBatch;
use App\Models\Serial;
use App\Models\User;
use App\Models\VerificationLog;
use App\Models\VrahramCustomer;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Laravel\Sanctum\Sanctum;
use PHPUnit\Framework\Attributes\Test;
use Tests\TestCase;

class ReportingAndNotificationIsolationTest extends TestCase
{
    use RefreshDatabase;

    #[Test]
    public function agency_verification_reports_exclude_global_and_other_agency_attempts(): void
    {
        $own = Agency::create(['code' => 'OWN', 'name' => 'Own']);
        $other = Agency::create(['code' => 'OTHER', 'name' => 'Other']);
        $productId = DB::table('products')->insertGetId([
            'sku' => 'P-REPORT', 'name' => 'Product', 'status' => 'active',
            'created_at' => now(), 'updated_at' => now(),
        ]);
        $ownBatch = ProductionBatch::create(['product_id' => $productId, 'agency_id' => $own->id, 'code' => 'OWN-B', 'planned_quantity' => 1]);
        $otherBatch = ProductionBatch::create(['product_id' => $productId, 'agency_id' => $other->id, 'code' => 'OTHER-B', 'planned_quantity' => 1]);
        $ownSerial = $this->serial($ownBatch, $own->id, $productId, 'OWN-S');
        $otherSerial = $this->serial($otherBatch, $other->id, $productId, 'OTHER-S');

        VerificationLog::create(['serial_id' => $ownSerial->id, 'serial_number' => 'OWN-S', 'result' => 'valid', 'verified_at' => now()]);
        VerificationLog::create(['serial_id' => $otherSerial->id, 'serial_number' => 'OTHER-S', 'result' => 'invalid', 'verified_at' => now()]);
        VerificationLog::create(['serial_number' => 'UNKNOWN', 'result' => 'invalid', 'verified_at' => now()]);

        $user = User::create(['agency_id' => $own->id, 'mobile' => '09121111111', 'name' => 'Agency', 'password' => bcrypt('password')]);
        $role = AccessRole::create(['slug' => 'agency', 'name' => 'Agency']);
        foreach (['dashboard', 'reports.verifications'] as $key) {
            $permission = AccessPermission::create(['key' => $key, 'name' => $key]);
            $role->permissions()->attach($permission);
        }
        $user->roles()->attach($role);
        Sanctum::actingAs($user);

        $this->getJson('/api/vrahram/dashboard')
            ->assertOk()
            ->assertJsonPath('data.verifications', 1)
            ->assertJsonPath('data.invalid_verifications', 0);
        $this->getJson('/api/vrahram/reports/verifications?date_from='.now()->toDateString())
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.result', 'valid')
            ->assertJsonPath('data.0.total', 1);
    }

    #[Test]
    public function notification_read_state_is_per_customer_and_private_notifications_are_hidden(): void
    {
        $first = VrahramCustomer::create(['name' => 'First', 'mobile' => '09122222221', 'password' => 'password123', 'status' => 'active']);
        $second = VrahramCustomer::create(['name' => 'Second', 'mobile' => '09122222222', 'password' => 'password123', 'status' => 'active']);
        $globalId = DB::table('customer_notifications')->insertGetId(['title' => 'Global', 'body' => 'Body', 'type' => 'info', 'created_at' => now(), 'updated_at' => now()]);
        $privateId = DB::table('customer_notifications')->insertGetId(['customer_id' => $first->id, 'title' => 'Private', 'body' => 'Body', 'type' => 'info', 'created_at' => now(), 'updated_at' => now()]);

        Sanctum::actingAs($first);
        $this->patchJson("/api/app/notifications/{$globalId}/read")->assertOk();
        $this->getJson('/api/app/notifications')->assertOk()->assertJsonCount(2, 'data.data');

        $agency = Agency::create(['code' => 'SUPPORT', 'name' => 'Support']);
        $productId = DB::table('products')->insertGetId(['sku' => 'SUPPORT-P', 'name' => 'Product', 'status' => 'active', 'created_at' => now(), 'updated_at' => now()]);
        $batch = ProductionBatch::create(['product_id' => $productId, 'agency_id' => $agency->id, 'code' => 'SUPPORT-B', 'planned_quantity' => 1]);
        $secondCustomerSerial = $this->serial($batch, $agency->id, $productId, 'SECOND-CUSTOMER-S');
        $secondCustomerSerial->update(['customer_id' => $second->id]);
        $this->postJson('/api/app/support', ['subject' => 'Invalid serial', 'body' => 'Should be rejected', 'serial_id' => $secondCustomerSerial->id])
            ->assertUnprocessable();

        Sanctum::actingAs($second);
        $this->getJson('/api/app/notifications')
            ->assertOk()
            ->assertJsonCount(1, 'data.data')
            ->assertJsonPath('data.data.0.id', $globalId)
            ->assertJsonPath('data.data.0.read_at', null);
        $this->patchJson("/api/app/notifications/{$privateId}/read")->assertNotFound();
    }

    #[Test]
    public function sensitive_admin_settings_are_encrypted_and_never_returned(): void
    {
        $admin = User::create(['username' => 'secure-admin', 'mobile' => '09123333333', 'name' => 'Admin', 'password' => bcrypt('password')]);
        $role = AccessRole::create(['slug' => 'super_admin', 'name' => 'Super Admin']);
        $admin->roles()->attach($role);
        Sanctum::actingAs($admin);

        $this->putJson('/api/vrahram/admin/settings/sms', [
            'key' => 'provider_password',
            'value' => 'top-secret-value',
            'is_sensitive' => true,
        ])->assertOk();

        $stored = DB::table('settings')->where('key', 'sms.provider_password')->value('value');
        $this->assertIsString($stored);
        $this->assertStringNotContainsString('top-secret-value', $stored);
        $this->getJson('/api/vrahram/admin/settings/sms')
            ->assertOk()
            ->assertJsonPath('data.0.value', null)
            ->assertJsonPath('data.0.is_sensitive', true);
    }

    #[Test]
    public function production_report_uses_a_mysql_safe_generated_total_alias(): void
    {
        $productId = DB::table('products')->insertGetId(['sku' => 'REPORT-P', 'name' => 'Product', 'status' => 'active', 'created_at' => now(), 'updated_at' => now()]);
        ProductionBatch::create(['product_id' => $productId, 'code' => 'REPORT-B', 'planned_quantity' => 10, 'generated_quantity' => 4, 'status' => 'generated']);
        $admin = User::create(['mobile' => '09127777777', 'name' => 'Admin', 'password' => bcrypt('password')]);
        $role = AccessRole::create(['slug' => 'super_admin', 'name' => 'Super Admin']);
        $admin->roles()->attach($role);
        Sanctum::actingAs($admin);

        $this->getJson('/api/vrahram/reports/production')
            ->assertOk()
            ->assertJsonPath('data.0.generated_total', '4')
            ->assertJsonMissingPath('data.0.generated');
    }

    private function serial(ProductionBatch $batch, int $agencyId, int $productId, string $number): Serial
    {
        return Serial::create([
            'production_batch_id' => $batch->id,
            'product_id' => $productId,
            'agency_id' => $agencyId,
            'serial_number' => $number,
            'verification_token_hash' => hash('sha256', $number),
            'status' => 'active',
        ]);
    }
}
