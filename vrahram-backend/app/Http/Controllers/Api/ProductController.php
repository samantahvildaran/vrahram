<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Product;
use App\Models\ProductImage;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;

class ProductController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $data = $request->validate(['search' => ['nullable', 'string', 'max:100'], 'status' => ['nullable', Rule::in(['active', 'inactive'])], 'category_id' => ['nullable', 'integer', 'exists:product_categories,id'], 'per_page' => ['nullable', 'integer', 'min:1', 'max:100']]);
        $query = Product::query()->with(['category:id,name', 'workshop:id,name,address,contact_phone,manager_name', 'images' => fn ($q) => $q->where('is_featured', true)])->withCount(['batches', 'serials'])->orderByDesc('id');
        $query->when($data['search'] ?? null, fn ($q, $v) => $q->where(fn ($x) => $x->where('name', 'like', "%{$v}%")->orWhere('sku', 'like', "%{$v}%")));
        $query->when($data['status'] ?? null, fn ($q, $v) => $q->where('status', $v));
        $query->when($data['category_id'] ?? null, fn ($q, $v) => $q->where('product_category_id', $v));

        return response()->json(['data' => $query->paginate($data['per_page'] ?? 20)->withQueryString()]);
    }

    public function store(Request $request): JsonResponse
    {
        $data = $this->validated($request);
        $product = DB::transaction(function () use ($data) {
            $features = $data['feature_values'] ?? [];
            unset($data['feature_values']);
            $product = Product::create($data);
            $this->syncFeatures($product, $features);

            return $product;
        });

        return response()->json(['data' => $this->full($product)], 201);
    }

    public function show(Product $product): JsonResponse
    {
        return response()->json(['data' => $this->full($product)]);
    }

    public function update(Request $request, Product $product): JsonResponse
    {
        $data = $this->validated($request, $product);
        DB::transaction(function () use ($product, $data) {
            $features = $data['feature_values'] ?? [];
            unset($data['feature_values']);
            $product->update($data);
            $this->syncFeatures($product, $features);
        });

        return response()->json(['data' => $this->full($product->fresh())]);
    }

    public function destroy(Product $product): JsonResponse
    {
        abort_if($product->batches()->exists() || $product->serials()->exists(), 422, 'این محصول دارای سری تولید یا سریال است و قابل حذف نیست؛ می‌توانید آن را غیرفعال کنید.');
        DB::transaction(function () use ($product) {
            foreach ($product->images as $image) {
                Storage::disk('public')->delete($image->path);
            }$product->images()->delete();
            $product->features()->detach();
            $product->delete();
        });

        return response()->json([], 204);
    }

    public function uploadImages(Request $request, Product $product): JsonResponse
    {
        $data = $request->validate(['images' => ['required', 'array', 'min:1', 'max:10'], 'images.*' => ['required', 'image', 'mimes:jpg,jpeg,png,webp', 'max:5120'], 'featured_index' => ['nullable', 'integer', 'min:0']]);
        abort_if($product->images()->count() + count($data['images']) > 10, 422, 'حداکثر ۱۰ تصویر برای هر محصول قابل ثبت است.');
        abort_if(isset($data['featured_index']) && $data['featured_index'] >= count($data['images']), 422, 'تصویر شاخص انتخاب‌شده معتبر نیست.');
        $start = (int) $product->images()->max('sort_order') + 1;
        $makeFeatured = isset($data['featured_index']) || ! $product->images()->where('is_featured', true)->exists();
        if ($makeFeatured) {
            $product->images()->update(['is_featured' => false]);
        }
        foreach ($data['images'] as $index => $file) {
            $product->images()->create(['path' => $file->store("products/{$product->id}", 'public'), 'alt' => $product->name, 'sort_order' => $start + $index, 'is_featured' => $makeFeatured && $index === ($data['featured_index'] ?? 0)]);
        }

        return response()->json(['data' => $product->images()->get()], 201);
    }

    public function updateImage(Request $request, Product $product, ProductImage $image): JsonResponse
    {
        abort_unless($image->product_id === $product->id, 404);
        $data = $request->validate(['is_featured' => ['nullable', 'boolean'], 'alt' => ['nullable', 'string', 'max:255'], 'sort_order' => ['nullable', 'integer', 'min:0']]);
        DB::transaction(function () use ($product, $image, $data) {
            if ($data['is_featured'] ?? false) {
                $product->images()->whereKeyNot($image->id)->update(['is_featured' => false]);
            }$image->update($data);
        });

        return response()->json(['data' => $image->fresh()]);
    }

    public function destroyImage(Product $product, ProductImage $image): JsonResponse
    {
        abort_unless($image->product_id === $product->id, 404);
        $wasFeatured = $image->is_featured;
        Storage::disk('public')->delete($image->path);
        $image->delete();
        if ($wasFeatured) {
            $product->images()->first()?->update(['is_featured' => true]);
        }

return response()->json([], 204);
    }

    private function syncFeatures(Product $product, array $values): void
    {
        $sync = [];
        foreach ($values as $item) {
            $value = trim((string) ($item['value'] ?? ''));
            if ($value !== '') {
                $sync[(int) $item['feature_id']] = ['value' => $value];
            }
        }$product->features()->sync($sync);
    }

    private function full(Product $product): Product
    {
        return $product->load(['category:id,name', 'workshop:id,name,address,contact_phone,manager_name', 'images', 'features:id,title'])->loadCount(['batches', 'serials']);
    }

    private function validated(Request $request, ?Product $product = null): array
    {
        return $request->validate(['product_category_id' => ['nullable', 'integer', 'exists:product_categories,id'], 'product_workshop_id' => ['nullable', 'integer', 'exists:product_workshops,id'], 'sku' => ['required', 'string', 'max:64', Rule::unique('products')->ignore($product?->id)], 'name' => ['required', 'string', 'max:255'], 'description' => ['nullable', 'string'], 'price' => ['sometimes', 'integer', 'min:0'], 'stock_quantity' => ['sometimes', 'integer', 'min:0'], 'is_sellable' => ['sometimes', 'boolean'], 'status' => ['required', Rule::in(['active', 'inactive'])], 'feature_values' => ['nullable', 'array'], 'feature_values.*.feature_id' => ['required', 'integer', 'exists:product_features,id'], 'feature_values.*.value' => ['nullable', 'string', 'max:2000']]);
    }
}
