<?php

namespace Tests\Feature;

use App\Models\AccessRole;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use PHPUnit\Framework\Attributes\Test;
use Tests\TestCase;

class ProductFeatureManagementTest extends TestCase
{
    use RefreshDatabase;

    #[Test]
    public function feature_crud_and_product_values_work_together(): void
    {
        $this->asSuperAdmin();
        $feature=$this->postJson('/api/admin/features',['title'=>'عیار','status'=>'active','sort_order'=>1])->assertCreated()->json('data');
        $this->getJson('/api/admin/features?search=عیار')->assertOk()->assertJsonPath('data.total',1);
        $this->putJson('/api/admin/features/'.$feature['id'],['title'=>'عیار طلا','status'=>'active','sort_order'=>2])->assertOk()->assertJsonPath('data.title','عیار طلا');

        $product=$this->postJson('/api/admin/products',['sku'=>'FEATURE-1','name'=>'محصول ویژگی‌دار','status'=>'active','feature_values'=>[['feature_id'=>$feature['id'],'value'=>'۱۸ عیار']]])->assertCreated()->assertJsonPath('data.features.0.pivot.value','۱۸ عیار')->json('data');
        $this->getJson('/api/admin/products/'.$product['id'])->assertOk()->assertJsonPath('data.features.0.title','عیار طلا')->assertJsonPath('data.features.0.pivot.value','۱۸ عیار');
        $this->deleteJson('/api/admin/features/'.$feature['id'])->assertUnprocessable();

        $this->putJson('/api/admin/products/'.$product['id'],['sku'=>'FEATURE-1','name'=>'محصول ویژگی‌دار','status'=>'active','feature_values'=>[]])->assertOk()->assertJsonCount(0,'data.features');
        $this->deleteJson('/api/admin/features/'.$feature['id'])->assertNoContent();
    }

    private function asSuperAdmin(): void
    {
        $user=User::create(['mobile'=>'09120000001','name'=>'Admin','password'=>bcrypt('password')]);
        $role=AccessRole::create(['slug'=>'super_admin','name'=>'مدیر کل']);
        $user->roles()->attach($role);
        Sanctum::actingAs($user);
    }
}
