<?php
namespace Tests\Feature;
use App\Models\Product;use App\Models\VrahramCustomer;use Illuminate\Foundation\Testing\RefreshDatabase;use Laravel\Sanctum\Sanctum;use PHPUnit\Framework\Attributes\Test;use Tests\TestCase;
class CustomerOrderCheckoutTest extends TestCase {use RefreshDatabase;
 #[Test]public function checkout_otp_creates_or_logs_in_customer_with_temporary_code():void{
  $this->postJson('/api/app/checkout-auth/request',['national_code'=>'1234567891','name'=>'مشتری جدید','mobile'=>'09121112222'])->assertOk()->assertJsonPath('data.existing_customer',false);
  $token=$this->postJson('/api/app/checkout-auth/verify',['national_code'=>'1234567891','name'=>'مشتری جدید','mobile'=>'09121112222','code'=>'1111'])->assertCreated()->assertJsonPath('data.created',true)->json('data.token');
  $this->assertNotEmpty($token);$this->assertDatabaseHas('vrahram_customers',['mobile'=>'09121112222','name'=>'مشتری جدید']);
  $this->postJson('/api/app/checkout-auth/request',['national_code'=>'1234567891','name'=>'نام جدید','mobile'=>'09121112222'])->assertOk()->assertJsonPath('data.existing_customer',true);
  $this->postJson('/api/app/checkout-auth/verify',['national_code'=>'1234567891','name'=>'نام جدید','mobile'=>'09121112222','code'=>'1111'])->assertOk()->assertJsonPath('data.created',false);
  $this->assertDatabaseHas('vrahram_customers',['mobile'=>'09121112222','name'=>'مشتری جدید']);
 }
 #[Test]public function checkout_otp_rejects_wrong_code():void{
  $this->postJson('/api/app/checkout-auth/request',['national_code'=>'1234567891','name'=>'مشتری','mobile'=>'09123334444'])->assertOk();
  $this->postJson('/api/app/checkout-auth/verify',['national_code'=>'1234567891','name'=>'مشتری','mobile'=>'09123334444','code'=>'2222'])->assertUnprocessable();
  $this->assertDatabaseMissing('vrahram_customers',['mobile'=>'09123334444']);
 }
 #[Test]public function customer_can_checkout_and_pay_in_test_mode_with_server_prices():void{
  $customer=VrahramCustomer::create(['name'=>'خریدار','mobile'=>'09120000000','password'=>'password123','status'=>'active']);Sanctum::actingAs($customer);
  $product=Product::create(['sku'=>'SHOP-1','national_code'=>'1234567891','name'=>'سکه تست','price'=>2500000,'stock_quantity'=>3,'is_sellable'=>true,'status'=>'active']);
  $order=$this->postJson('/api/app/orders',['items'=>[['product_id'=>$product->id,'quantity'=>2]],'national_code'=>'1234567891','recipient_name'=>'خریدار','recipient_mobile'=>'09120000000','shipping_province'=>'تهران','shipping_city'=>'تهران','shipping_postal_code'=>'1234567890','shipping_address'=>'خیابان آزمایشی','shipping_plaque'=>'۱۲'])->assertCreated()->assertJsonPath('data.total',5000000)->assertJsonPath('data.shipping_city','تهران')->json('data');
  $this->postJson('/api/app/orders/'.$order['id'].'/pay')->assertOk()->assertJsonPath('data.status','paid')->assertJsonPath('data.test_mode',true);
  $this->assertDatabaseHas('orders',['id'=>$order['id'],'payment_status'=>'paid']);$this->assertDatabaseHas('products',['id'=>$product->id,'stock_quantity'=>1]);
 }
 #[Test]public function checkout_rejects_client_price_and_insufficient_stock():void{
  $customer=VrahramCustomer::create(['name'=>'خریدار','mobile'=>'09120000001','password'=>'password123','status'=>'active']);Sanctum::actingAs($customer);
  $product=Product::create(['sku'=>'SHOP-2','national_code'=>'1234567891','name'=>'محصول محدود','price'=>1000,'stock_quantity'=>1,'is_sellable'=>true,'status'=>'active']);
  $this->postJson('/api/app/orders',['items'=>[['product_id'=>$product->id,'quantity'=>2,'price'=>1]],'national_code'=>'1234567891','recipient_name'=>'خریدار','recipient_mobile'=>'09120000001','shipping_province'=>'تهران','shipping_city'=>'تهران','shipping_postal_code'=>'1234567890','shipping_address'=>'نشانی آزمایشی','shipping_plaque'=>'۱'])->assertStatus(422);
 }
 #[Test] public function order_details_and_retry_payment_belong_to_the_owner(): void {
  $customer=VrahramCustomer::create(['name'=>'خریدار','mobile'=>'09120000005','password'=>'password123','status'=>'active']);
  Sanctum::actingAs($customer);
  $product=Product::create(['sku'=>'RETRY-1','name'=>'کالای تست','price'=>1500,'stock_quantity'=>4,'is_sellable'=>true,'status'=>'active']);
  $order=$this->postJson('/api/app/orders',['items'=>[['product_id'=>$product->id,'quantity'=>1]],'national_code'=>'1234567891','recipient_name'=>'خریدار','recipient_mobile'=>'09120000005','shipping_province'=>'تهران','shipping_city'=>'تهران','shipping_postal_code'=>'1234567890','shipping_address'=>'نشانی آزمایشی سفارش','shipping_plaque'=>'۱'])->assertCreated()->json('data');
  $this->getJson('/api/app/orders/'.$order['id'])->assertOk()->assertJsonPath('data.items.0.product_name','کالای تست')->assertJsonPath('data.recipient_name','خریدار');
  $other=VrahramCustomer::create(['name'=>'دیگری','mobile'=>'09120000006','password'=>'password123','status'=>'active']);
  Sanctum::actingAs($other);
  $this->getJson('/api/app/orders/'.$order['id'])->assertNotFound();
  $this->postJson('/api/app/orders/'.$order['id'].'/pay')->assertNotFound();
  Sanctum::actingAs($customer);
  $saved=\App\Models\Order::findOrFail($order['id']);
  $saved->update(['status'=>'cancelled']);
  $this->postJson('/api/app/orders/'.$order['id'].'/pay')->assertUnprocessable();
  $this->assertDatabaseCount('payments',0);
  $saved->update(['status'=>'pending','payment_status'=>'failed']);
  $this->postJson('/api/app/orders/'.$order['id'].'/pay')->assertOk()->assertJsonPath('data.status','paid');
  $this->postJson('/api/app/orders/'.$order['id'].'/pay')->assertUnprocessable();
  $this->assertDatabaseCount('orders',1);
  $this->assertDatabaseCount('payments',1);
  $this->assertDatabaseHas('products',['id'=>$product->id,'stock_quantity'=>3]);
 }
 #[Test] public function checkout_defaults_use_only_the_authenticated_customers_latest_order(): void {
  $this->getJson('/api/app/checkout-defaults')->assertUnauthorized();
  $customer=VrahramCustomer::create(['name'=>'نام حساب','mobile'=>'09120000007','password'=>'password123','status'=>'active','national_code_encrypted'=>'1234567891']);
  Sanctum::actingAs($customer);
  $this->getJson('/api/app/checkout-defaults')->assertOk()->assertJsonPath('data.recipient_name','نام حساب')->assertJsonPath('data.recipient_mobile','09120000007')->assertJsonPath('data.national_code','1234567891')->assertJsonPath('data.shipping_address','');
  $fields=['customer_id'=>$customer->id,'status'=>'pending','payment_status'=>'unpaid','subtotal'=>1000,'total'=>1000,'recipient_name'=>'گیرنده قبلی','recipient_mobile'=>'09120000008','shipping_province'=>'تهران','shipping_city'=>'تهران','shipping_postal_code'=>'1234567890','shipping_address'=>'نشانی قبلی','shipping_plaque'=>'۱۲','shipping_unit'=>'۳'];
  \App\Models\Order::create($fields+['order_number'=>'DEFAULT-1']);
  \App\Models\Order::create(array_merge($fields,['order_number'=>'DEFAULT-2','recipient_name'=>'گیرنده جدید','shipping_address'=>'نشانی جدید']));
  $this->getJson('/api/app/checkout-defaults')->assertOk()->assertJsonPath('data.recipient_name','گیرنده جدید')->assertJsonPath('data.shipping_address','نشانی جدید')->assertJsonPath('data.shipping_unit','۳')->assertJsonMissingPath('data.notes');
  $other=VrahramCustomer::create(['name'=>'کاربر دیگر','mobile'=>'09120000009','password'=>'password123','status'=>'active']);
  Sanctum::actingAs($other);
  $this->getJson('/api/app/checkout-defaults')->assertOk()->assertJsonPath('data.recipient_name','کاربر دیگر')->assertJsonPath('data.national_code','')->assertJsonPath('data.shipping_address','');
 }
}
