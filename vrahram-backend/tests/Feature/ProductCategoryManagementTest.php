<?php

namespace Tests\Feature;

use App\Models\AccessRole;
use App\Models\Product;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use PHPUnit\Framework\Attributes\Test;
use Tests\TestCase;

class ProductCategoryManagementTest extends TestCase
{
    use RefreshDatabase;

    #[Test]
    public function admin_can_manage_categories_and_search_them(): void
    {
        $this->asSuperAdmin();
        $parent=$this->postJson('/api/admin/categories',['name'=>'طلا','slug'=>'gold','status'=>'active','sort_order'=>1])->assertCreated()->json('data');
        $child=$this->postJson('/api/admin/categories',['parent_id'=>$parent['id'],'name'=>'انگشتر','slug'=>'rings','status'=>'active','sort_order'=>2])->assertCreated()->assertJsonPath('data.parent.name','طلا')->json('data');
        $this->getJson('/api/admin/categories?search=rings&status=active')->assertOk()->assertJsonPath('data.total',1)->assertJsonPath('data.data.0.id',$child['id']);
        $this->putJson('/api/admin/categories/'.$child['id'],['parent_id'=>$parent['id'],'name'=>'انگشتر طلا','slug'=>'gold-rings','status'=>'inactive','sort_order'=>3])->assertOk()->assertJsonPath('data.name','انگشتر طلا');
        $this->deleteJson('/api/admin/categories/'.$child['id'])->assertNoContent();
        $this->deleteJson('/api/admin/categories/'.$parent['id'])->assertNoContent();
    }

    #[Test]
    public function category_with_products_or_children_cannot_be_deleted_and_parent_cycles_are_rejected(): void
    {
        $this->asSuperAdmin();
        $parent=$this->postJson('/api/admin/categories',['name'=>'والد','slug'=>'parent','status'=>'active'])->assertCreated()->json('data');
        $child=$this->postJson('/api/admin/categories',['parent_id'=>$parent['id'],'name'=>'فرزند','slug'=>'child','status'=>'active'])->assertCreated()->json('data');
        $this->deleteJson('/api/admin/categories/'.$parent['id'])->assertUnprocessable();
        $this->putJson('/api/admin/categories/'.$parent['id'],['parent_id'=>$child['id'],'name'=>'والد','slug'=>'parent','status'=>'active'])->assertUnprocessable()->assertJsonValidationErrors('parent_id');
        Product::create(['product_category_id'=>$child['id'],'sku'=>'CAT-1','name'=>'محصول','status'=>'active']);
        $this->deleteJson('/api/admin/categories/'.$child['id'])->assertUnprocessable();
    }

    private function asSuperAdmin(): void
    {
        $user=User::create(['mobile'=>'09120000000','name'=>'Admin','password'=>bcrypt('password')]);
        $role=AccessRole::create(['slug'=>'super_admin','name'=>'مدیر کل']);
        $user->roles()->attach($role);
        Sanctum::actingAs($user);
    }
}
