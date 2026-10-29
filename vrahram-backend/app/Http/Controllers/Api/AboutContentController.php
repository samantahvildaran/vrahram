<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;

class AboutContentController extends Controller
{
    public function show(): JsonResponse
    {
        $value = $this->value();

        return response()->json(['data' => $this->withImageUrl($value)]);
    }

    public function save(Request $request): JsonResponse
    {
        $data = $request->validate([
            'image' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:5120'],
            'hero_eyebrow' => ['required', 'string', 'max:100'],
            'hero_title' => ['required', 'string', 'max:255'],
            'hero_subtitle' => ['required', 'string', 'max:500'],
            'section_eyebrow' => ['required', 'string', 'max:100'],
            'section_title' => ['required', 'string', 'max:255'],
            'body' => ['required', 'string', 'max:10000'],
            'body_format' => ['nullable', 'in:html'],
            'card_1_title' => ['required', 'string', 'max:150'],
            'card_1_text' => ['required', 'string', 'max:1000'],
            'card_2_title' => ['required', 'string', 'max:150'],
            'card_2_text' => ['required', 'string', 'max:1000'],
            'card_3_title' => ['required', 'string', 'max:150'],
            'card_3_text' => ['required', 'string', 'max:1000'],
        ]);
        if (($data['body_format'] ?? null) === 'html' && trim(html_entity_decode(strip_tags($data['body']), ENT_QUOTES, 'UTF-8'), " \t\n\r\0\x0B\xC2\xA0") === '') {
            throw \Illuminate\Validation\ValidationException::withMessages(['body' => 'متن درباره ما را بنویسید.']);
        }
        $current = $this->value();
        if ($request->hasFile('image')) {
            if (! empty($current['hero_image_path'])) {
                Storage::disk('public')->delete($current['hero_image_path']);
            }
            $data['hero_image_path'] = $request->file('image')->store('content/about', 'public');
        } elseif (! empty($current['hero_image_path'])) {
            $data['hero_image_path'] = $current['hero_image_path'];
        }
        unset($data['image']);
        DB::table('settings')->updateOrInsert(
            ['key' => 'general.about'],
            ['value' => json_encode($data, JSON_UNESCAPED_UNICODE), 'is_sensitive' => false, 'created_at' => now(), 'updated_at' => now()],
        );

        return response()->json(['data' => $this->withImageUrl($data)]);
    }

    private function value(): array
    {
        $stored = DB::table('settings')->where('key', 'general.about')->value('value');
        $value = $stored ? json_decode($stored, true) : [];

        return is_array($value) ? $value : ['body' => is_string($value) ? $value : ''];
    }

    private function withImageUrl(array $value): array
    {
        $value['hero_image_url'] = ! empty($value['hero_image_path'])
            ? url('/api/app/content/about/image').'?v='.urlencode((string) DB::table('settings')->where('key', 'general.about')->value('updated_at'))
            : null;

        return $value;
    }
}
