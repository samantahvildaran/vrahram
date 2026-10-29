<?php

namespace Tests\Feature;

use App\Models\AccessPermission;
use App\Models\AccessRole;
use App\Models\Agency;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use PHPUnit\Framework\Attributes\Test;
use Tests\TestCase;

class CoreManagementTest extends TestCase
{
    use RefreshDatabase;

    #[Test]
    public function product_category_and_product_crud_support_search_filters_and_pagination(): void
    {
        $this->asSuperAdmin();
        $category=$this->postJson('/api/vrahram/categories',['name'=>'انگشتر','slug'=>'rings','status'=>'active','sort_order'=>1])->assertCreated()->json('data');
        $product=$this->postJson('/api/vrahram/products',['product_category_id'=>$category['id'],'sku'=>'VR-RING-1','name'=>'انگشتر بهرام','description'=>'طلای ۱۸ عیار','attributes'=>['weight'=>4.2],'status'=>'active'])->assertCreated()->json('data');
        $this->getJson('/api/vrahram/products?search=VR-RING&status=active&category_id='.$category['id'].'&per_page=10')->assertOk()->assertJsonPath('data.total',1)->assertJsonPath('data.data.0.name','انگشتر بهرام');
        $this->putJson('/api/vrahram/products/'.$product['id'],['product_category_id'=>$category['id'],'sku'=>'VR-RING-1','name'=>'انگشتر ویرایش‌شده','status'=>'inactive'])->assertOk()->assertJsonPath('data.status','inactive');
        $this->deleteJson('/api/vrahram/categories/'.$category['id'])->assertUnprocessable();
        $this->deleteJson('/api/vrahram/products/'.$product['id'])->assertNoContent();
        $this->deleteJson('/api/vrahram/categories/'.$category['id'])->assertNoContent();
    }

    #[Test]
    public function agency_and_customer_crud_are_new_domain_resources(): void
    {
        $this->asSuperAdmin();
        $agency=$this->postJson('/api/vrahram/agencies',['code'=>'TEH-01','name'=>'نمایندگی تهران','mobile'=>'09120000000','status'=>'active','address'=>['city'=>'تهران']])->assertCreated()->json('data');
        $this->getJson('/api/vrahram/agencies?search=TEH-01')->assertOk()->assertJsonPath('data.total',1);
        $customer=$this->postJson('/api/vrahram/customers',['name'=>'مشتری تست','mobile'=>'09121111111','status'=>'active'])->assertCreated()->json('data');
        $this->putJson('/api/vrahram/customers/'.$customer['id'],['name'=>'مشتری ویرایش‌شده','mobile'=>'09121111111','status'=>'inactive'])->assertOk()->assertJsonPath('data.status','inactive');
        $this->deleteJson('/api/vrahram/customers/'.$customer['id'])->assertNoContent();
        $this->deleteJson('/api/vrahram/agencies/'.$agency['id'])->assertNoContent();
        $this->assertSoftDeleted('vrahram_customers',['id'=>$customer['id']]);
    }

    #[Test]
    public function agency_and_panel_user_contact_data_must_be_valid_and_unique(): void
    {
        $this->asSuperAdmin();
        $agency=$this->postJson('/api/vrahram/agencies',['code'=>'UNIQUE-01','name'=>'نمایندگی یکتا','mobile'=>'09123334444','email'=>'agency@example.test','status'=>'active'])->assertCreated()->json('data');
        $this->postJson('/api/vrahram/agencies',['code'=>'UNIQUE-02','name'=>'نمایندگی دوم','mobile'=>$agency['mobile'],'email'=>'other@example.test','status'=>'active'])->assertUnprocessable();
        $this->postJson('/api/vrahram/agencies',['code'=>'UNIQUE-03','name'=>'نمایندگی سوم','mobile'=>'0912000','email'=>'third@example.test','status'=>'active'])->assertUnprocessable();
        $role=AccessRole::where('slug','super_admin')->firstOrFail();
        $payload=['name'=>'کاربر یکتا','username'=>'unique.panel','mobile'=>'09124445555','email'=>'user@example.test','password'=>'password123','roles'=>[$role->id]];
        $this->postJson('/api/vrahram/admin/users',$payload)->assertCreated();
        $this->postJson('/api/vrahram/admin/users',[...$payload,'username'=>'another.panel'])->assertUnprocessable();
        $this->postJson('/api/vrahram/admin/users',[...$payload,'mobile'=>'09125556666'])->assertUnprocessable();
    }

    #[Test]
    public function permissions_are_enforced_per_action(): void
    {
        $user=$this->user(); $this->assign($user,'admin',['products.view']); Sanctum::actingAs($user);
        $this->getJson('/api/vrahram/products')->assertOk();
        $this->postJson('/api/vrahram/products',['sku'=>'DENIED','name'=>'Denied','status'=>'active'])->assertForbidden();
        $this->getJson('/api/vrahram/agencies')->assertForbidden();
        $this->getJson('/api/vrahram/customers')->assertForbidden();
    }

    #[Test]
    public function seeded_permissions_have_persian_display_names(): void
    {
        app(DatabaseSeeder::class)->run();
        $this->assertDatabaseHas('access_permissions', ['key' => 'access.permissions', 'name' => 'مدیریت سطوح دسترسی']);
        $this->assertDatabaseHas('access_permissions', ['key' => 'serials.generate', 'name' => 'تولید سریال و QR']);
    }

    #[Test]
    public function agency_user_management_is_server_scoped_and_cannot_accept_another_agency(): void
    {
        $own=Agency::create(['code'=>'OWN','name'=>'Own']); $other=Agency::create(['code'=>'OTHER','name'=>'Other']);
        $operator=$this->user($own->id); $this->assign($operator,'agency',['agencies.view','agencies.update','agencies.users']); Sanctum::actingAs($operator);
        $created=$this->postJson('/api/vrahram/agency-users',['agency_id'=>$other->id,'name'=>'کاربر جدید','mobile'=>'09123334444','password'=>'password123'])->assertCreated()->json('data');
        $this->assertSame($own->id,$created['agency_id']);
        $this->getJson('/api/vrahram/agencies')->assertOk()->assertJsonPath('data.total',1)->assertJsonPath('data.data.0.id',$own->id);
        $this->getJson('/api/vrahram/agencies/'.$other->id)->assertNotFound();
        $this->postJson('/api/vrahram/agencies',['code'=>'NO','name'=>'No','status'=>'active'])->assertForbidden();
        $otherUser=$this->user($other->id); $this->assign($otherUser,'agency');
        $this->putJson('/api/vrahram/agency-users/'.$otherUser->id,['name'=>'Attack','mobile'=>$otherUser->mobile])->assertNotFound();
    }

    private function asSuperAdmin(): User { $user=$this->user(); $this->assign($user,'super_admin'); Sanctum::actingAs($user); return $user; }
    private function user(?int $agencyId=null): User { return User::create(['agency_id'=>$agencyId,'mobile'=>'09'.str_pad((string)random_int(1,999999999),9,'0',STR_PAD_LEFT),'name'=>'Test User','password'=>bcrypt('password')]); }
    private function assign(User $user,string $roleSlug,array $keys=[]): void { $role=AccessRole::firstOrCreate(['slug'=>$roleSlug],['name'=>$roleSlug]); $user->roles()->syncWithoutDetaching([$role->id]); foreach($keys as $key){$p=AccessPermission::firstOrCreate(['key'=>$key],['name'=>$key]);$role->permissions()->syncWithoutDetaching([$p->id]);} }
}
