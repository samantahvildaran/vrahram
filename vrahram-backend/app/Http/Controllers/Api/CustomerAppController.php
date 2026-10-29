<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Product;
use App\Models\ProductCategory;
use App\Models\VerificationLog;
use App\Models\VrahramCustomer;
use App\Services\SettingService;
use App\Support\IranianNationalCode;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\Facades\Storage;
use Symfony\Component\HttpFoundation\StreamedResponse;

class CustomerAppController extends Controller
{
    public function categories(): JsonResponse
    {
        $categories = ProductCategory::query()->select(['id', 'parent_id', 'name', 'slug'])->with('parent:id,name')->withCount(['products' => fn($q) => $q->where('status', 'active')])->where('status', 'active')->orderBy('sort_order')->orderBy('name')->get();

        return response()->json(['data' => $categories]);
    }

    public function products(Request $request): JsonResponse
    {
        $data = $request->validate(['search' => ['nullable', 'string', 'max:100'], 'category_id' => ['nullable', 'integer', 'exists:product_categories,id'], 'per_page' => ['nullable', 'integer', 'min:1', 'max:50']]);
        $query = Product::query()->select(['id', 'product_category_id', 'product_workshop_id', 'sku', 'name', 'description', 'price', 'stock_quantity', 'is_sellable'])->with(['category:id,name', 'workshop:id,name,code,address,contact_phone,manager_name', 'images' => fn($q) => $q->where('is_featured', true)])->where('status', 'active')->latest('id');
        $query->when($data['search'] ?? null, fn($q, $value) => $q->where(fn($item) => $item->where('name', 'like', "%{$value}%")->orWhere('sku', 'like', "%{$value}%")));
        $query->when($data['category_id'] ?? null, fn($q, $value) => $q->where('product_category_id', $value));

        return response()->json(['data' => $query->paginate($data['per_page'] ?? 20)->withQueryString()]);
    }

    public function product(int $product): JsonResponse
    {
        $item = Product::query()->select(['id', 'product_category_id', 'product_workshop_id', 'sku', 'name', 'description', 'price', 'stock_quantity', 'is_sellable', 'attributes'])->with(['category:id,name', 'workshop:id,name,code,address,contact_phone,manager_name', 'images', 'features:id,title'])->where('status', 'active')->findOrFail($product);

        return response()->json(['data' => $item]);
    }

    public function content(string $page): JsonResponse
    {
        abort_unless(in_array($page, ['about', 'contact', 'footer'], true), 404);
        $value = DB::table('settings')->where('key', "general.{$page}")->value('value');

        $content = $value ? json_decode($value, true) : ($page === 'contact' ? [] : '');
        if ($page === 'about' && is_array($content)) {
            $content['hero_image_url'] = ! empty($content['hero_image_path']) ? url('/api/app/content/about/image') . '?v=' . urlencode((string) DB::table('settings')->where('key', 'general.about')->value('updated_at')) : null;
        }

        return response()->json(['data' => $content]);
    }

    public function aboutImage(): StreamedResponse
    {
        $stored = DB::table('settings')->where('key', 'general.about')->value('value');
        $content = $stored ? json_decode($stored, true) : [];
        $path = is_array($content) ? ($content['hero_image_path'] ?? null) : null;
        abort_unless($path && Storage::disk('public')->exists($path), 404);

        return Storage::disk('public')->response($path, null, ['Cache-Control' => 'public, max-age=86400']);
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
        $key = 'customer-login:' . $request->ip() . '|' . $data['mobile'];
        $maxAttempts = max(1, (int) SettingService::get('security.customer_login_attempts', 5));
        $blockSeconds = max(60, (int) SettingService::get('security.block_minutes', 5) * 60);
        abort_if(RateLimiter::tooManyAttempts($key, $maxAttempts), 429, 'تلاش بیش از حد. کمی بعد دوباره امتحان کنید.');
        $customer = VrahramCustomer::where('mobile', $data['mobile'])->where('status', 'active')->first();
        if (! $customer || ! Hash::check($data['password'], $customer->password)) {
            RateLimiter::hit($key, $blockSeconds);

            return response()->json(['message' => 'شماره موبایل یا رمز عبور نادرست است.'], 401);
        }
        RateLimiter::clear($key);

        return response()->json(['data' => ['customer' => $customer, 'token' => $customer->createToken('customer-app')->plainTextToken]]);
    }

    public function requestCheckoutOtp(Request $request): JsonResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:255', 'regex:/.*\S.*/u'],
            'mobile' => ['required', 'regex:/^09[0-9]{9}$/'],
            'national_code' => ['required', new IranianNationalCode],
        ]);

        $customer = VrahramCustomer::withTrashed()->where('mobile', $data['mobile'])->first();
        abort_if($customer && ($customer->trashed() || $customer->status !== 'active'), 403, 'این حساب امکان ثبت سفارش ندارد.');

        $nationalCode = IranianNationalCode::normalize($data['national_code']);
        $nationalCodeHash = IranianNationalCode::hash($nationalCode);
        $this->assertNationalCodeCanBelongToCustomer($customer, $nationalCodeHash);

        // کد ثابت موقت است؛ هنگام اتصال پیامک، تولید و ارسال کد در همین نقطه جایگزین می‌شود.
        cache()->put('checkout-otp:' . $data['mobile'], Hash::make('1111'), now()->addMinutes(3));

        return response()->json(['data' => [
            'existing_customer' => (bool) $customer,
            'expires_in' => 180,
            'message' => 'کد چهاررقمی ورود ارسال شد.',
        ]]);
    }

    public function verifyCheckoutOtp(Request $request): JsonResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:255', 'regex:/.*\S.*/u'],
            'mobile' => ['required', 'regex:/^09[0-9]{9}$/'],
            'national_code' => ['required', new IranianNationalCode],
            'code' => ['required', 'digits:4'],
        ]);
        $key = 'checkout-otp-attempt:' . ($request->ip() ?? 'unknown') . '|' . $data['mobile'];
        abort_if(RateLimiter::tooManyAttempts($key, 5), 429, 'تعداد تلاش‌ها بیش از حد مجاز است. کمی بعد دوباره امتحان کنید.');
        $hash = cache()->get('checkout-otp:' . $data['mobile']);
        if (! $hash || ! Hash::check($data['code'], $hash)) {
            RateLimiter::hit($key, 300);
            return response()->json(['message' => 'کد ورود نادرست یا منقضی شده است.'], 422);
        }

        $customer = VrahramCustomer::withTrashed()->where('mobile', $data['mobile'])->first();
        abort_if($customer && ($customer->trashed() || $customer->status !== 'active'), 403, 'این حساب امکان ثبت سفارش ندارد.');

        $nationalCode = IranianNationalCode::normalize($data['national_code']);
        $nationalCodeHash = IranianNationalCode::hash($nationalCode);
        $this->assertNationalCodeCanBelongToCustomer($customer, $nationalCodeHash);

        $created = ! $customer;

        if (! $customer) {
            $customer = VrahramCustomer::create([
                'name' => trim($data['name']),
                'mobile' => $data['mobile'],
                'national_code_hash' => $nationalCodeHash,
                'national_code_encrypted' => $nationalCode,
                'password' => bin2hex(random_bytes(32)),
                'mobile_verified_at' => now(),
                'status' => 'active',
            ]);
        } elseif (! $customer->national_code_hash) {
            $customer->update([
                'national_code_hash' => $nationalCodeHash,
                'national_code_encrypted' => $nationalCode,
            ]);
        }

        cache()->forget('checkout-otp:' . $data['mobile']);
        RateLimiter::clear($key);
        return response()->json(['data' => [
            'customer' => $customer,
            'token' => $customer->createToken('customer-checkout')->plainTextToken,
            'created' => $created,
        ]], $created ? 201 : 200);
    }

    public function checkoutDefaults(Request $request): JsonResponse
    {
        $customer = $request->user();
        $lastOrder = $customer->orders()->latest('id')->first();
        return response()->json(['data' => [
            'recipient_name' => $lastOrder?->recipient_name ?? $customer->name,
            'recipient_mobile' => $lastOrder?->recipient_mobile ?? $customer->mobile,
            'national_code' => $customer->national_code_encrypted ?? '',
            'shipping_province' => $lastOrder?->shipping_province ?? '',
            'shipping_city' => $lastOrder?->shipping_city ?? '',
            'shipping_postal_code' => $lastOrder?->shipping_postal_code ?? '',
            'shipping_address' => $lastOrder?->shipping_address ?? '',
            'shipping_plaque' => $lastOrder?->shipping_plaque ?? '',
            'shipping_unit' => $lastOrder?->shipping_unit ?? '',
        ]])->header('Cache-Control', 'no-store, private');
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
        $query = DB::table('customer_notifications as n')->leftJoin('customer_notification_reads as nr', fn($join) => $join->on('nr.notification_id', '=', 'n.id')->where('nr.customer_id', '=', $customerId))->where(fn($q) => $q->where('n.customer_id', $customerId)->orWhereNull('n.customer_id'))->select(['n.id', 'n.title', 'n.body', 'n.type', 'nr.read_at', 'n.created_at'])->latest('n.id');

        return response()->json(['data' => $query->paginate(30)]);
    }

    public function readNotification(Request $request, int $notification): JsonResponse
    {
        $visible = DB::table('customer_notifications')->where('id', $notification)->where(fn($q) => $q->where('customer_id', $request->user()->id)->orWhereNull('customer_id'))->exists();
        abort_unless($visible, 404);
        DB::table('customer_notification_reads')->upsert([['notification_id' => $notification, 'customer_id' => $request->user()->id, 'read_at' => now(), 'created_at' => now(), 'updated_at' => now()]], ['notification_id', 'customer_id'], ['read_at', 'updated_at']);

        return response()->json(['message' => 'اعلان خوانده شد.']);
    }

    private function assertNationalCodeCanBelongToCustomer(
        ?VrahramCustomer $customer,
        string $nationalCodeHash,
    ): void {
        if (
            $customer?->national_code_hash &&
            ! hash_equals($customer->national_code_hash, $nationalCodeHash)
        ) {
            abort(422, 'کد ملی با اطلاعات ثبت‌شده این حساب مطابقت ندارد.');
        }

        $query = VrahramCustomer::withTrashed()
            ->where('national_code_hash', $nationalCodeHash);

        if ($customer) {
            $query->where('id', '!=', $customer->id);
        }

        abort_if(
            $query->exists(),
            422,
            'این کد ملی قبلاً برای حساب دیگری ثبت شده است.',
        );
    }
}