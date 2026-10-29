<?php

namespace Tests\Feature;

use App\Models\AccessRole;
use App\Models\Product;
use App\Models\ProductionBatch;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Laravel\Sanctum\Sanctum;
use PHPUnit\Framework\Attributes\Test;
use Tests\TestCase;

class ProductImageManagementTest extends TestCase
{
    use RefreshDatabase;

    #[Test]
    public function admin_can_upload_select_and_delete_product_images(): void
    {
        Storage::fake('public');$this->asSuperAdmin();
        $product=Product::create(['sku'=>'IMAGE-1','name'=>'محصول تصویری','status'=>'active']);
        $pixel=base64_decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=');
        $images=$this->post('/api/admin/products/'.$product->id.'/images',['images'=>[UploadedFile::fake()->createWithContent('one.png',$pixel),UploadedFile::fake()->createWithContent('two.png',$pixel)],'featured_index'=>1],['Accept'=>'application/json'])->assertCreated()->assertJsonCount(2,'data')->assertJsonPath('data.1.is_featured',true)->json('data');
        Storage::disk('public')->assertExists($images[0]['path']);Storage::disk('public')->assertExists($images[1]['path']);
        $this->patchJson('/api/admin/products/'.$product->id.'/images/'.$images[0]['id'],['is_featured'=>true])->assertOk()->assertJsonPath('data.is_featured',true);
        $this->assertDatabaseHas('product_images',['id'=>$images[1]['id'],'is_featured'=>false]);
        $this->deleteJson('/api/admin/products/'.$product->id.'/images/'.$images[0]['id'])->assertNoContent();
        Storage::disk('public')->assertMissing($images[0]['path']);
        $this->assertDatabaseHas('product_images',['id'=>$images[1]['id'],'is_featured'=>true]);
        $this->deleteJson('/api/admin/products/'.$product->id)->assertNoContent();
        $this->assertDatabaseMissing('product_images',['product_id'=>$product->id]);
        Storage::disk('public')->assertMissing($images[1]['path']);
    }

    #[Test]
    public function product_with_a_production_batch_cannot_be_deleted(): void
    {
        $this->asSuperAdmin();$product=Product::create(['sku'=>'LOCKED-1','name'=>'محصول تولیدشده','status'=>'active']);
        ProductionBatch::create(['product_id'=>$product->id,'code'=>'BATCH-LOCKED','planned_quantity'=>1]);
        $this->deleteJson('/api/admin/products/'.$product->id)->assertUnprocessable()->assertJsonPath('message','این محصول دارای سری تولید یا سریال است و قابل حذف نیست؛ می‌توانید آن را غیرفعال کنید.');
        $this->assertDatabaseHas('products',['id'=>$product->id,'deleted_at'=>null]);
    }

    private function asSuperAdmin(): void
    {
        $user=User::create(['mobile'=>'09120000002','name'=>'Admin','password'=>bcrypt('password')]);$role=AccessRole::create(['slug'=>'super_admin','name'=>'مدیر کل']);$user->roles()->attach($role);Sanctum::actingAs($user);
    }
}
