<?php

namespace Tests\Feature;

use App\Models\Product;
use App\Models\ProductCategory;
use App\Models\ProductFeature;
use App\Models\ProductWorkshop;
use Illuminate\Foundation\Testing\RefreshDatabase;
use PHPUnit\Framework\Attributes\Test;
use Tests\TestCase;

class CustomerProductCatalogTest extends TestCase
{
    use RefreshDatabase;

    #[Test]
    public function customer_catalog_exposes_only_active_categories_and_products_with_details(): void
    {
        $category=ProductCategory::create(['name'=>'انگشتر','slug'=>'rings','status'=>'active']);
        ProductCategory::create(['name'=>'مخفی','slug'=>'hidden','status'=>'inactive']);
        $workshop=ProductWorkshop::create(['name'=>'کارگاه مرکزی','code'=>'WS-1','status'=>'active']);
        $feature=ProductFeature::create(['title'=>'عیار','status'=>'active']);
        $product=Product::create(['product_category_id'=>$category->id,'product_workshop_id'=>$workshop->id,'sku'=>'APP-1','name'=>'انگشتر تست','description'=>'توضیحات محصول','status'=>'active']);
        $product->features()->attach($feature->id,['value'=>'۱۸ عیار']);
        $product->images()->create(['path'=>'products/test/featured.jpg','is_featured'=>true]);
        Product::create(['sku'=>'INACTIVE-1','name'=>'مخفی','status'=>'inactive']);

        $this->getJson('/api/app/categories')->assertOk()->assertJsonCount(1,'data')->assertJsonPath('data.0.products_count',1);
        $this->getJson('/api/app/products?category_id='.$category->id)->assertOk()->assertJsonPath('data.total',1)->assertJsonPath('data.data.0.images.0.is_featured',true)->assertJsonPath('data.data.0.workshop.code','WS-1');
        $this->getJson('/api/app/products/'.$product->id)->assertOk()->assertJsonPath('data.category.name','انگشتر')->assertJsonPath('data.features.0.pivot.value','۱۸ عیار')->assertJsonPath('data.images.0.url',fn($url)=>str_ends_with($url,'/storage/products/test/featured.jpg'));
    }
}
