<?php

namespace App\Services;

use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Http;

class MeliPayamakService
{
    /** Error values documented by the provider for BaseServiceNumber. */
    private const ERROR_CODES = ['-7', '-6', '-5', '-4', '-3', '-2', '-1', '0', '2', '6', '7', '10', '11'];

    public function sendPattern(string $mobile, string $pattern, array $values): bool
    {
        $status = 'failed';
        $reference = null;
        $error = null;

        try {
            if ((bool) SettingService::get('sms.test_mode', config('services.melipayamak.test_mode'))) {
                $status = 'sent';
                $reference = 'test-'.now()->format('YmdHis');
            } else {
            $username = SettingService::get('sms.username', config('services.melipayamak.username'));
            $password = SettingService::get('sms.password', config('services.melipayamak.password'));
            if (!$username || !$password || !$pattern) {
                throw new \RuntimeException('تنظیمات ملی پیامک یا شناسه الگو تکمیل نشده است.');
            }

            $response = Http::timeout(15)->asForm()->post(SettingService::get('sms.endpoint', config('services.melipayamak.endpoint')), [
                'username' => $username,
                'password' => $password,
                'text' => implode(';', array_values($values)),
                'to' => $mobile,
                'bodyId' => $pattern,
            ]);
            $response->throw();
            $reference = trim($response->body(), "\" \t\n\r\0\x0B");
            $status = is_numeric($reference) && (int) $reference > 0 && !in_array($reference, self::ERROR_CODES, true)
                ? 'sent'
                : 'failed';
            if ($status === 'failed') {
                $error = 'پاسخ ناموفق درگاه: '.$reference;
            }
            }
        } catch (\Throwable $exception) {
            $error = $exception->getMessage();
        }

        DB::table('sms_logs')->insert([
            'mobile' => $mobile,
            'type' => 'pattern',
            'provider' => 'melipayamak',
            'status' => $status,
            'provider_reference' => $reference,
            'error' => $error,
            'metadata' => json_encode(['pattern' => $pattern], JSON_UNESCAPED_UNICODE),
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        return $status === 'sent';
    }
}
