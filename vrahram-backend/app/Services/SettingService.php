<?php

namespace App\Services;

use Illuminate\Support\Facades\Crypt;
use Illuminate\Support\Facades\DB;

class SettingService
{
    public static function get(string $key, mixed $default = null): mixed
    {
        $row = DB::table('settings')->where('key', $key)->first(['value', 'is_sensitive']);
        if (! $row) return $default;
        try {
            $value = json_decode($row->value, true);
            if ($row->is_sensitive) $value = json_decode(Crypt::decryptString($value), true);

            return $value ?? $default;
        } catch (\Throwable) {
            return $default;
        }
    }
}
