<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Product;
use App\Models\ProductCategory;
use App\Models\VerificationLog;
use App\Models\VrahramCustomer;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\RateLimiter;

class CustomerAppController extends Controller
{
    public function categories(): JsonResponse
    {
        $categories = ProductCategory::query()->select(['id', 'parent_id', 'name', 'slug'])->with('parent:id,name')->withCount(['products' => fn ($q) => $q->where('status', 'active')])->where('status', 'active')->orderBy('sort_order')->orderBy('name')->get();

        return response()->json(['data' => $categories]);
    }

    public function products(Request $request): JsonResponse
    {
        $data = $request->validate(['search' => ['nullable', 'string', 'max:100'], 'category_id' => ['nullable', 'integer', 'exists:product_categories,id'], 'per_page' => ['nullable', 'integer', 'min:1', 'max:50']]);
        $query = Product::query()->select(['id', 'product_category_id', 'product_workshop_id', 'sku', 'name', 'description'])->with(['category:id,name', 'workshop:id,name,address,contact_phone,manager_name', 'images' => fn ($q) => $q->where('is_featured', true)])->where('status', 'active')->latest('id');
        $query->when($data['search'] ?? null, fn ($q, $value) => $q->where(fn ($item) => $item->where('name', 'like', "%{$value}%")->orWhere('sku', 'like', "%{$value}%")));
        $query->when($data['category_id'] ?? null, fn ($q, $value) => $q->where('product_category_id', $value));

        return response()->json(['data' => $query->paginate($data['per_page'] ?? 20)->withQueryString()]);
    }

    public function product(int $product): JsonResponse
    {
        $item = Product::query()->select(['id', 'product_category_id', 'product_workshop_id', 'sku', 'name', 'description'])->with(['category:id,name', 'workshop:id,name,address,contact_phone,manager_name', 'images', 'features:id,title'])->where('status', 'active')->findOrFail($product);

        return response()->json(['data' => $item]);
    }

    public function content(string $page): JsonResponse
    {
        abort_unless(in_array($page, ['about', 'contact'], true), 404);
        $value = DB::table('settings')->where('key', "general.{$page}")->value('value');

        return response()->json(['data' => $value ? json_decode($value, true) : ($page === 'contact' ? [] : '')]);
    }

    public function register(Request $request): JsonResponse
    {
        $data = $request->validate(['name' => ['required', 'string', 'max:255'], 'mobile' => ['required', 'regex:/^09[0-9]{9}$/', 'unique:vrahram_customers,mobile'], 'password' => ['required', 'string', 'min:8']]);
        $customer = VrahramCustomer::create($data + ['status' => 'active', 'mobile_verified_at' => now()]);

        return response()->json(['data' => ['customer' => $customer, 'token' => $customer->createToken('customer-app')->plainTextToken]], 201);
    }

    public function login(Request $request): JsonResponse
    {
        $data = $request->validate(['mobile' => ['required', 'string'], 'password' => ['required', 'string']]);
        $key = 'customer-login:'.$request->ip().'|'.$data['mobile'];
        abort_if(RateLimiter::tooManyAttempts($key, 5), 429, 'تلاش بیش از حد. کمی بعد دوباره امتحان کنید.');
        $customer = VrahramCustomer::where('mobile', $data['mobile'])->where('status', 'active')->first();
        if (! $customer || ! Hash::check($data['password'], $customer->password)) {
            RateLimiter::hit($key, 300);

            return response()->json(['message' => 'شماره موبایل یا رمز عبور نادرست است.'], 401);
        }RateLimiter::clear($key);

        return response()->json(['data' => ['customer' => $customer, 'token' => $customer->createToken('customer-app')->plainTextToken]]);
    }

    public function profile(Request $request): JsonResponse
    {
        return response()->json(['data' => $request->user()]);
    }

    public function history(Request $request): JsonResponse
    {
        $ids = $request->user()->serials()->pluck('id');

        return response()->json(['data' => VerificationLog::query()->whereIn('serial_id', $ids)->select(['id', 'serial_id', 'serial_number', 'result', 'verified_at'])->latest('id')->paginate(30)]);
    }

    public function logout(Request $request): JsonResponse
    {
        $request->user()->currentAccessToken()?->delete();

        return response()->json(['message' => 'خروج انجام شد.']);
    }

    public function notifications(Request $request): JsonResponse
    {
        $customerId = $request->user()->id;
        $query = DB::table('customer_notifications as n')->leftJoin('customer_notification_reads as nr', fn ($join) => $join->on('nr.notification_id', '=', 'n.id')->where('nr.customer_id', '=', $customerId))->where(fn ($q) => $q->where('n.customer_id', $customerId)->orWhereNull('n.customer_id'))->select(['n.id', 'n.title', 'n.body', 'n.type', 'nr.read_at', 'n.created_at'])->latest('n.id');

        return response()->json(['data' => $query->paginate(30)]);
    }

    public function readNotification(Request $request, int $notification): JsonResponse
    {
        $visible = DB::table('customer_notifications')->where('id', $notification)->where(fn ($q) => $q->where('customer_id', $request->user()->id)->orWhereNull('customer_id'))->exists();
        abort_unless($visible, 404);
        DB::table('customer_notification_reads')->upsert([['notification_id' => $notification, 'customer_id' => $request->user()->id, 'read_at' => now(), 'created_at' => now(), 'updated_at' => now()]], ['notification_id', 'customer_id'], ['read_at', 'updated_at']);

        return response()->json(['message' => 'اعلان خوانده شد.']);
    }
}
