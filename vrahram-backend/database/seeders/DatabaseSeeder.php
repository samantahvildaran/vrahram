<?php

namespace Database\Seeders;

use App\Models\AccessPermission;
use App\Models\AccessRole;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $permissions = [
            'dashboard' => 'داشبورد مدیریتی',
            'orders.view' => 'مشاهده سفارش‌ها', 'orders.update' => 'تغییر وضعیت سفارش‌ها',
            'products.view' => 'مشاهده محصولات', 'products.create' => 'افزودن محصول', 'products.update' => 'ویرایش محصول', 'products.delete' => 'حذف محصول', 'products.categories' => 'مدیریت دسته‌بندی محصولات',
            'agencies.view' => 'مشاهده نمایندگی‌ها', 'agencies.create' => 'افزودن نمایندگی', 'agencies.update' => 'ویرایش نمایندگی', 'agencies.delete' => 'حذف نمایندگی', 'agencies.users' => 'مدیریت کاربران نمایندگی',
            'customers.view' => 'مشاهده مشتریان', 'customers.create' => 'افزودن مشتری', 'customers.update' => 'ویرایش مشتری', 'customers.delete' => 'حذف مشتری',
            'batches.view' => 'مشاهده سری‌های تولید', 'batches.create' => 'ایجاد سری تولید', 'batches.update' => 'ویرایش سری تولید', 'serials.view' => 'مشاهده سریال‌ها', 'serials.generate' => 'تولید سریال و QR', 'serials.print' => 'چاپ QR',
            'verifications.view' => 'مشاهده استعلام‌ها', 'verifications.suspicious' => 'مشاهده موارد مشکوک', 'support.view' => 'مشاهده درخواست‌های پشتیبانی', 'support.in_progress' => 'پیگیری درخواست پشتیبانی', 'support.closed' => 'بستن درخواست پشتیبانی', 'support.update' => 'پاسخ و ویرایش پشتیبانی',
            'reports.production' => 'گزارش تولید', 'reports.verifications' => 'گزارش استعلام', 'reports.agencies' => 'گزارش نمایندگی‌ها',
            'access.users' => 'مدیریت کاربران پنل', 'access.roles' => 'مدیریت نقش‌ها', 'access.permissions' => 'مدیریت سطوح دسترسی',
            'settings.general' => 'تنظیمات عمومی', 'settings.sms' => 'تنظیمات پیامک', 'settings.security' => 'تنظیمات امنیت', 'settings.activity_logs' => 'مشاهده گزارش فعالیت‌ها',
        ];

        DB::transaction(function () use ($permissions) {
            foreach ($permissions as $key => $name) {
                AccessPermission::updateOrCreate(['key' => $key], ['name' => $name]);
            }

            foreach (['super_admin' => 'مدیر کل', 'admin' => 'مدیر', 'agency' => 'نمایندگی', 'support' => 'پشتیبانی'] as $slug => $name) {
                AccessRole::updateOrCreate(['slug' => $slug], ['name' => $name]);
            }

            $admin = User::updateOrCreate(
                ['username' => env('VRAHRAM_SUPER_ADMIN_USERNAME', 'zagrosrayan')],
                [
                    'mobile' => env('VRAHRAM_SUPER_ADMIN_MOBILE', '09000000000'),
                    'name' => env('VRAHRAM_SUPER_ADMIN_NAME', 'مدیر کل زاگرس رایان'),
                    'password' => Hash::make(env('VRAHRAM_SUPER_ADMIN_PASSWORD') ?: throw new \RuntimeException('VRAHRAM_SUPER_ADMIN_PASSWORD must be set before seeding.')),
                    'has_password' => true,
                    'is_admin' => true,
                    'agency_id' => null,
                ]
            );

            $superAdminRole = AccessRole::where('slug', 'super_admin')->firstOrFail();
            $admin->roles()->sync([$superAdminRole->id]);

            // A newly created agency account must be usable immediately. The
            // API still derives every data scope from user.agency_id.
            $agencyRole = AccessRole::where('slug', 'agency')->firstOrFail();
            $agencyRole->permissions()->syncWithoutDetaching(
                AccessPermission::whereIn('key', [
                    'dashboard', 'products.view', 'batches.view', 'batches.create', 'batches.update',
                    'serials.view', 'serials.generate', 'serials.print', 'verifications.view',
                    'verifications.suspicious', 'agencies.view', 'agencies.update', 'agencies.users',
                    'customers.view', 'support.view', 'support.update', 'reports.production', 'reports.verifications',
                ])->pluck('id')->all()
            );
        });
    }
}
