<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Services\MeliPayamakService;
use App\Services\SettingService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\RateLimiter;

class AuthController extends Controller
{
    public function __construct(private MeliPayamakService $sms) {}

    private function panelUser(User $user): array
    {
        $roles = $user->roles()->pluck('slug')->values()->all();

        return ['id' => $user->id, 'username' => $user->username, 'full_name' => $user->name, 'mobile' => $user->mobile, 'avatar_url' => $user->avatar, 'role' => $roles[0] ?? 'user', 'roles' => $roles, 'is_super_admin' => in_array('super_admin', $roles, true), 'agency_id' => $user->agency_id, 'permissions' => $user->permissionKeys(), 'created_at' => $user->created_at, 'updated_at' => $user->updated_at];
    }

    public function checkMobile(Request $request): JsonResponse
    {
        $data = $request->validate(['mobile' => ['required', 'string']]);
        $user = User::where('mobile', trim($data['mobile']))->orWhere('username', strtolower(trim($data['mobile'])))->first();

        return $user ? response()->json(['ok' => true, 'hasPassword' => $user->has_password]) : response()->json(['ok' => false, 'message' => 'کاربری یافت نشد.'], 404);
    }

    public function verify(Request $request): JsonResponse
    {
        $data = $request->validate(['mobile' => ['required', 'string'], 'credential' => ['required', 'string'], 'rememberMe' => ['nullable', 'boolean']]);
        $identity = strtolower(trim($data['mobile']));
        $ipKey = 'panel-login-ip:'.($request->ip() ?? 'unknown');
        $identityKey = 'panel-login-user:'.$identity;
        $maxAttempts = max(1, (int) SettingService::get('security.admin_login_attempts', 5));
        $ipAttempts = min(3, $maxAttempts);
        $blockMinutes = max(1, (int) SettingService::get('security.block_minutes', 5));
        $blockSeconds = $blockMinutes * 60;

        if (RateLimiter::tooManyAttempts($ipKey, $ipAttempts)) {
            return $this->blockedResponse($ipKey, "این نشانی اینترنتی به دلیل {$ipAttempts} تلاش ناموفق، {$blockMinutes} دقیقه مسدود شده است.", 'ip');
        }
        if (RateLimiter::tooManyAttempts($identityKey, $maxAttempts)) {
            return $this->blockedResponse($identityKey, "این حساب به دلیل {$maxAttempts} تلاش ناموفق، {$blockMinutes} دقیقه مسدود شده است.", 'user');
        }

        $user = User::where('mobile', trim($data['mobile']))->orWhere('username', $identity)->first();
        if (! $user || ! Hash::check($data['credential'], $user->password)) {
            RateLimiter::hit($ipKey, $blockSeconds);
            RateLimiter::hit($identityKey, $blockSeconds);
            if (RateLimiter::attempts($identityKey) >= $maxAttempts) {
                return $this->blockedResponse($identityKey, "این حساب به دلیل {$maxAttempts} تلاش ناموفق، {$blockMinutes} دقیقه مسدود شده است.", 'user');
            }
            if (RateLimiter::attempts($ipKey) >= $ipAttempts) {
                return $this->blockedResponse($ipKey, "این نشانی اینترنتی به دلیل {$ipAttempts} تلاش ناموفق، {$blockMinutes} دقیقه مسدود شده است.", 'ip');
            }

            return response()->json(['message' => 'نام کاربری یا رمز عبور نادرست است.', 'remaining_attempts' => max(0, $maxAttempts - RateLimiter::attempts($identityKey))], 401);
        }

        RateLimiter::clear($ipKey);
        RateLimiter::clear($identityKey);
        $minutes = ($data['rememberMe'] ?? false) ? 43200 : 10080;
        $token = $user->createToken('panel', ['*'], now()->addMinutes($minutes))->plainTextToken;
        $user->update(['last_login' => now()]);

        return response()->json(['success' => true, 'data' => ['user' => $this->panelUser($user), 'token' => $token]]);
    }

    private function blockedResponse(string $key, string $message, string $scope): JsonResponse
    {
        return response()->json(['success' => false, 'message' => $message, 'data' => ['retry_after' => max(1, RateLimiter::availableIn($key)), 'block_scope' => $scope]], 429);
    }

    public function profile(Request $request): JsonResponse
    {
        return response()->json(['success' => true, 'data' => ['user' => $this->panelUser($request->user())]]);
    }

    public function updateProfile(Request $request): JsonResponse
    {
        $user = $request->user();
        $data = $request->validate(['name' => ['sometimes', 'string', 'max:255'], 'email' => ['sometimes', 'nullable', 'email', 'unique:users,email,'.$user->id], 'username' => ['sometimes', 'string', 'unique:users,username,'.$user->id]]);
        $user->update($data);

        return response()->json(['message' => 'پروفایل به‌روزرسانی شد.']);
    }

    public function changePassword(Request $request): JsonResponse
    {
        $data = $request->validate(['currentPassword' => ['required', 'string'], 'newPassword' => ['required', 'string', 'min:8']]);
        abort_unless(Hash::check($data['currentPassword'], $request->user()->password), 422, 'رمز فعلی نادرست است.');
        $request->user()->update(['password' => Hash::make($data['newPassword']), 'has_password' => true]);

        return response()->json(['message' => 'رمز عبور تغییر کرد.']);
    }

    public function sendOtp(Request $request): JsonResponse
    {
        return $this->otp($request);
    }

    public function forgotPassword(Request $request): JsonResponse
    {
        return $this->otp($request);
    }

    private function otp(Request $request): JsonResponse
    {
        $data = $request->validate(['mobile' => ['required', 'regex:/^09[0-9]{9}$/']]);
        abort_unless(User::where('mobile', $data['mobile'])->exists(), 404, 'کاربری با این شماره موبایل یافت نشد.');
        $cooldownKey = 'password-reset-cooldown:'.$data['mobile'];
        $resendAt = (int) cache()->get($cooldownKey, 0);
        if ($resendAt > now()->timestamp) {
            return response()->json([
                'message' => 'کد قبلاً ارسال شده است. تا پایان زمان سه‌دقیقه‌ای منتظر بمانید.',
                'data' => $this->otpTiming($resendAt),
            ], 429);
        }

        $ipKey = 'otp-send-ip:'.($request->ip() ?? 'unknown');
        abort_if(RateLimiter::tooManyAttempts($ipKey, 10), 429, 'تعداد درخواست‌ها بیش از حد مجاز است. پنج دقیقه بعد تلاش کنید.');
        $code = (string) random_int(100000, 999999);
        abort_unless($this->sms->sendPattern($data['mobile'], (string) SettingService::get('sms.otp_pattern', config('services.melipayamak.otp_pattern')), ['code' => $code]), 503, 'ارسال پیامک انجام نشد.');
        $resendAt = now()->addMinutes(3)->timestamp;
        cache()->put('otp:'.$data['mobile'], Hash::make($code), 180);
        cache()->put($cooldownKey, $resendAt, 180);
        RateLimiter::hit($ipKey, 300);
        $response = ['message' => 'کد تأیید ارسال شد و تا ۳ دقیقه معتبر است.', 'data' => $this->otpTiming($resendAt)];
        if (config('services.melipayamak.test_mode')) {
            $response['data']['test_code'] = $code;
        }

        return response()->json($response);
    }

    private function otpTiming(int $resendAt): array
    {
        return [
            'retry_after' => max(0, $resendAt - now()->timestamp),
            'resend_at' => $resendAt,
            'server_time' => now()->timestamp,
        ];
    }

    public function verifyResetOtp(Request $request): JsonResponse
    {
        $data = $request->validate(['mobile' => ['required', 'regex:/^09[0-9]{9}$/'], 'otp' => ['required', 'digits:6']]);
        $key = 'otp-verify:'.$request->ip().'|'.$data['mobile'];
        abort_if(RateLimiter::tooManyAttempts($key, 5), 429, 'تلاش‌های ناموفق بیش از حد مجاز است. پنج دقیقه بعد تلاش کنید.');
        $hash = cache()->get('otp:'.$data['mobile']);
        if (! $hash || ! Hash::check($data['otp'], $hash)) {
            RateLimiter::hit($key, 300);

            return response()->json(['message' => 'کد تأیید نادرست یا منقضی شده است.'], 422);
        }
        cache()->forget('otp:'.$data['mobile']);
        RateLimiter::clear($key);
        $resetToken = bin2hex(random_bytes(32));
        cache()->put('reset-token:'.hash('sha256', $resetToken), $data['mobile'], 600);

        return response()->json(['message' => 'کد تأیید شد.', 'data' => ['reset_token' => $resetToken]]);
    }

    public function resetPassword(Request $request): JsonResponse
    {
        $data = $request->validate(['mobile' => ['required', 'regex:/^09[0-9]{9}$/'], 'password' => ['required', 'string', 'min:8', 'confirmed'], 'reset_token' => ['required', 'string', 'size:64']]);
        $mobile = cache()->pull('reset-token:'.hash('sha256', $data['reset_token']));
        abort_unless($mobile && hash_equals((string) $mobile, $data['mobile']), 403, 'مجوز بازنشانی رمز نامعتبر یا منقضی شده است.');
        $user = User::where('mobile', $data['mobile'])->firstOrFail();
        $user->update(['password' => Hash::make($data['password']), 'has_password' => true]);
        $user->tokens()->delete();

        return response()->json(['message' => 'رمز عبور با موفقیت بازنشانی شد.']);
    }

    public function logout(Request $request): JsonResponse
    {
        $request->user()->currentAccessToken()?->delete();

        return response()->json(['message' => 'خروج انجام شد.']);
    }
}
