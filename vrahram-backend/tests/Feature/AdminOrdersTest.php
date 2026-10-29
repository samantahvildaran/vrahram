<?php
namespace Tests\Feature;
use App\Models\{AccessPermission,AccessRole,User,Order,VrahramCustomer};
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class AdminOrdersTest extends TestCase {
 use RefreshDatabase;
 private function admin(array $permissions): User {
  $role=AccessRole::firstOrCreate(['slug'=>'admin'],['name'=>'مدیر']);
  $role->permissions()->sync(AccessPermission::whereIn('key',$permissions)->pluck('id'));
  $user=User::create(['username'=>'orders-admin','name'=>'مدیر','mobile'=>'09120000001','password'=>'password']);
  $user->roles()->attach($role);Sanctum::actingAs($user);return $user;
 }
 private function order(string $status='pending',string $payment='unpaid'): Order {
  $customer=VrahramCustomer::create(['name'=>'خریدار','mobile'=>'09120000002','password'=>'password','status'=>'active']);
  return Order::create(['customer_id'=>$customer->id,'order_number'=>'ADMIN-100','status'=>$status,'payment_status'=>$payment,'subtotal'=>1000,'total'=>1000,'recipient_name'=>'گیرنده','recipient_mobile'=>'09120000002','shipping_address'=>'نشانی آزمایشی']);
 }
 public function test_list_filters_details_and_read_only_permission(): void {
  $order=$this->order();$this->getJson('/api/admin/orders')->assertUnauthorized();
  $this->admin(['orders.view']);
  $this->getJson('/api/admin/orders?search=ADMIN&status=pending&payment_status=unpaid')->assertOk()->assertJsonPath('data.total',1);
  $this->getJson('/api/admin/orders?payment_status=paid')->assertOk()->assertJsonPath('data.total',0);
  $this->getJson('/api/admin/orders/'.$order->id)->assertOk()->assertJsonPath('data.customer.name','خریدار');
  $this->patchJson('/api/admin/orders/'.$order->id.'/status',['status'=>'cancelled','expected_status'=>'pending'])->assertForbidden();
 }
 public function test_paid_order_follows_shipping_and_delivery_transitions(): void {
  $order=$this->order('processing','paid');$this->admin(['orders.view','orders.update']);
  $url='/api/admin/orders/'.$order->id.'/status';
  $this->patchJson($url,['status'=>'completed','expected_status'=>'processing'])->assertUnprocessable();
  $this->patchJson($url,['status'=>'cancelled','expected_status'=>'processing'])->assertUnprocessable();
  $this->patchJson($url,['status'=>'shipped','expected_status'=>'processing'])->assertOk()->assertJsonPath('data.status','shipped');
  $this->patchJson($url,['status'=>'completed','expected_status'=>'processing'])->assertConflict();
  $this->patchJson($url,['status'=>'completed','expected_status'=>'shipped'])->assertOk()->assertJsonPath('data.payment_status','paid');
 }
 public function test_unpaid_order_can_be_cancelled_but_not_shipped(): void {
  $order=$this->order();$this->admin(['orders.update']);$url='/api/admin/orders/'.$order->id.'/status';
  $this->patchJson($url,['status'=>'shipped','expected_status'=>'pending'])->assertUnprocessable();
  $this->patchJson($url,['status'=>'cancelled','expected_status'=>'pending'])->assertOk()->assertJsonPath('data.status','cancelled')->assertJsonPath('data.payment_status','unpaid');
 }
 public function test_no_permission_and_agency_users_cannot_read_orders(): void {
  $user=$this->admin([]);$this->getJson('/api/admin/orders')->assertForbidden();
  $role=AccessRole::firstOrCreate(['slug'=>'agency'],['name'=>'نمایندگی']);
  $role->permissions()->sync(AccessPermission::where('key','orders.view')->pluck('id'));
  $user->roles()->sync([$role->id]);$this->getJson('/api/admin/orders')->assertForbidden();
 }
}
