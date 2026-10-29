<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\HomepageSlide;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;

class HomepageContentController extends Controller
{
    public function public(): JsonResponse
    {
        return response()->json(['data' => ['slides' => HomepageSlide::where('status', 'active')->orderBy('sort_order')->orderBy('id')->get()]]);
    }

    public function admin(): JsonResponse
    {
        return response()->json(['data' => ['slides' => HomepageSlide::orderBy('sort_order')->orderBy('id')->get()]]);
    }

    public function saveSlide(Request $r, ?HomepageSlide $slide = null): JsonResponse
    {
        $d = $r->validate(['image' => [$slide ? 'nullable' : 'required', 'image', 'mimes:jpg,jpeg,png,webp', 'max:5120'], 'link' => ['nullable', 'string', 'max:2048'], 'status' => ['required', Rule::in(['active', 'inactive'])], 'sort_order' => ['nullable', 'integer', 'min:0']]);
        $slide ??= new HomepageSlide;
        if (isset($d['image'])) {
            if ($slide->image_path) {
                Storage::disk('public')->delete($slide->image_path);
            }$d['image_path'] = $d['image']->store('homepage/slides', 'public');
        }unset($d['image']);
        $slide->fill($d)->save();
        $created = $slide->wasRecentlyCreated;

        return response()->json(['data' => $slide->fresh()], $created ? 201 : 200);
    }

    public function destroySlide(HomepageSlide $slide): JsonResponse
    {
        Storage::disk('public')->delete($slide->image_path);
        $slide->delete();

        return response()->json([], 204);
    }
}
