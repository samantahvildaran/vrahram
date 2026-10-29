<?php
use Illuminate\Database\Migrations\Migration;
use App\Models\AccessPermission;
use App\Models\AccessRole;
return new class extends Migration {
    public function up(): void {
        $ids=[];
        foreach (['orders.view'=>'مشاهده سفارش‌ها','orders.update'=>'تغییر وضعیت سفارش‌ها'] as $key=>$name) {
            $ids[]=AccessPermission::firstOrCreate(['key'=>$key],['name'=>$name])->id;
        }
        AccessRole::where('slug','admin')->first()?->permissions()->syncWithoutDetaching($ids);
    }
    public function down(): void {
        foreach (AccessPermission::whereIn('key',['orders.view','orders.update'])->get() as $permission) {
            $permission->roles()->detach();
            $permission->delete();
        }
    }
};
