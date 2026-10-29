<?php

namespace App\Http\Middleware;

use App\Models\User;
use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Symfony\Component\HttpFoundation\Response;

class AuditMutations
{
    public function handle(Request $request, Closure $next): Response
    {
        $response = $next($request);

        if (in_array($request->method(), ['POST', 'PUT', 'PATCH', 'DELETE'], true)
            && $response->getStatusCode() < 400
            && $request->user() instanceof User) {
            DB::table('audit_logs')->insert([
                'user_id' => $request->user()->id,
                'agency_id' => $request->user()->agency_id,
                'action' => $this->label($request),
                'ip_address' => $request->ip(),
                'request_id' => $request->header('X-Request-ID'),
                'created_at' => now(),
            ]);
        }

        return $response;
    }

    private function label(Request $request): string
    {
        $path = $request->path();
        $method = $request->method();

        return match (true) {
            str_contains($path, '/admin/orders/') && $method === 'PATCH' => 'تغییر وضعیت سفارش ' . $request->route('order')?->order_number . ' به ' . $request->input('status'),
            str_contains($path, '/batches/') && str_ends_with($path, '/generate') => 'شروع تولید سریال',
            str_contains($path, '/batches/') && str_ends_with($path, '/activate') => 'فعال‌سازی سری تولید',
            str_contains($path, '/batches/') && str_ends_with($path, '/block') => 'مسدودسازی سری تولید',
            str_contains($path, '/support/') && $method === 'PUT' => 'به‌روزرسانی درخواست پشتیبانی',
            str_contains($path, '/admin/roles') => $method === 'POST' ? 'افزودن نقش' : 'ویرایش نقش',
            str_contains($path, '/admin/users') => $method === 'POST' ? 'افزودن کاربر پنل' : ($method === 'DELETE' ? 'حذف کاربر پنل' : 'ویرایش کاربر پنل'),
            str_contains($path, '/admin/permissions') => $method === 'POST' ? 'افزودن سطح دسترسی' : 'ویرایش سطح دسترسی',
            str_contains($path, '/products') => $method === 'POST' ? 'افزودن محصول' : ($method === 'DELETE' ? 'حذف محصول' : 'ویرایش محصول'),
            str_contains($path, '/categories') => $method === 'POST' ? 'افزودن دسته‌بندی' : ($method === 'DELETE' ? 'حذف دسته‌بندی' : 'ویرایش دسته‌بندی'),
            str_contains($path, '/agencies') => $method === 'POST' ? 'افزودن نمایندگی' : ($method === 'DELETE' ? 'حذف نمایندگی' : 'ویرایش نمایندگی'),
            str_contains($path, '/agency-users') => $method === 'POST' ? 'افزودن کاربر نمایندگی' : ($method === 'DELETE' ? 'حذف کاربر نمایندگی' : 'ویرایش کاربر نمایندگی'),
            str_contains($path, '/batches') => $method === 'POST' ? 'افزودن سری تولید' : ($method === 'DELETE' ? 'حذف سری تولید' : 'ویرایش سری تولید'),
            str_contains($path, '/logout') => 'خروج از حساب',
            default => 'ثبت تغییرات در پنل',
        };
    }
}
