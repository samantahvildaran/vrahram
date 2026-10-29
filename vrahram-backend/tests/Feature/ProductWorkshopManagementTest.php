<?php

namespace Tests\Feature;

use App\Models\AccessRole;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use PHPUnit\Framework\Attributes\Test;
use Tests\TestCase;

class ProductWorkshopManagementTest extends TestCase
{
    use RefreshDatabase;

    #[Test]
    public function workshop_crud_and_product_assignment_are_complete(): void
    {
        $this->asSuperAdmin();
        $workshop = $this->postJson('/api/admin/workshops', ['name' => 'کارگاه مرکزی', 'address' => 'تهران، بازار بزرگ', 'contact_phone' => '021-12345678', 'manager_name' => 'علی رضایی', 'status' => 'active'])->assertCreated()->assertJsonPath('data.manager_name', 'علی رضایی')->json('data');
        $this->getJson('/api/admin/workshops?search=021-12345678&status=active')->assertOk()->assertJsonPath('data.total', 1);
        $this->putJson('/api/admin/workshops/'.$workshop['id'], ['name' => 'کارگاه ویرایش‌شده', 'address' => 'تهران، بازار زرگرها', 'contact_phone' => '021-87654321', 'manager_name' => 'رضا علیزاده', 'status' => 'active'])->assertOk()->assertJsonPath('data.manager_name', 'رضا علیزاده');
        $product = $this->postJson('/api/admin/products', ['product_workshop_id' => $workshop['id'], 'sku' => 'WORKSHOP-1', 'name' => 'محصول کارگاه', 'status' => 'active'])->assertCreated()->assertJsonPath('data.workshop.contact_phone', '021-87654321')->json('data');
        $this->getJson('/api/admin/products/'.$product['id'])->assertOk()->assertJsonPath('data.workshop.name', 'کارگاه ویرایش‌شده');
        $this->deleteJson('/api/admin/workshops/'.$workshop['id'])->assertUnprocessable()->assertJsonPath('message', 'این کارگاه به محصول متصل است و قابل حذف نیست؛ می‌توانید آن را غیرفعال کنید.');
        $this->putJson('/api/admin/workshops/'.$workshop['id'], ['name' => 'کارگاه ویرایش‌شده', 'address' => 'تهران، بازار زرگرها', 'contact_phone' => '021-87654321', 'manager_name' => 'رضا علیزاده', 'status' => 'inactive'])->assertOk()->assertJsonPath('data.status', 'inactive');
        $this->putJson('/api/admin/products/'.$product['id'], ['product_workshop_id' => null, 'sku' => 'WORKSHOP-1', 'name' => 'محصول کارگاه', 'status' => 'active'])->assertOk()->assertJsonPath('data.workshop', null);
        $this->deleteJson('/api/admin/workshops/'.$workshop['id'])->assertNoContent();
    }

    private function asSuperAdmin(): void
    {
        $user = User::create(['mobile' => '09120000003', 'name' => 'Admin', 'password' => bcrypt('password')]);
        $role = AccessRole::create(['slug' => 'super_admin', 'name' => 'مدیر کل']);
        $user->roles()->attach($role);
        Sanctum::actingAs($user);
    }
}
