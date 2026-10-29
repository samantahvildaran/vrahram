<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\ProductWorkshop;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class ProductWorkshopController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $data = $request->validate(['search' => ['nullable', 'string', 'max:100'], 'status' => ['nullable', Rule::in(['active', 'inactive'])], 'per_page' => ['nullable', 'integer', 'min:1', 'max:1000']]);
        $query = ProductWorkshop::query()->withCount('products')->latest('id');
        $query->when($data['search'] ?? null, fn ($q, $value) => $q->where(fn ($item) => $item->where('name', 'like', "%{$value}%")->orWhere('address', 'like', "%{$value}%")->orWhere('contact_phone', 'like', "%{$value}%")->orWhere('manager_name', 'like', "%{$value}%")));
        $query->when($data['status'] ?? null, fn ($q, $value) => $q->where('status', $value));

        return response()->json(['data' => $query->paginate($data['per_page'] ?? 50)->withQueryString()]);
    }

    public function store(Request $request): JsonResponse
    {
        return response()->json(['data' => ProductWorkshop::create($this->validated($request))], 201);
    }

    public function show(ProductWorkshop $workshop): JsonResponse
    {
        return response()->json(['data' => $workshop->loadCount('products')]);
    }

    public function update(Request $request, ProductWorkshop $workshop): JsonResponse
    {
        $workshop->update($this->validated($request, $workshop));

        return response()->json(['data' => $workshop->fresh()->loadCount('products')]);
    }

    public function destroy(ProductWorkshop $workshop): JsonResponse
    {
        abort_if($workshop->products()->exists(), 422, 'این کارگاه به محصول متصل است و قابل حذف نیست؛ می‌توانید آن را غیرفعال کنید.');
        $workshop->delete();

        return response()->json([], 204);
    }

    private function validated(Request $request, ?ProductWorkshop $workshop = null): array
    {
        return $request->validate(['name' => ['required', 'string', 'max:255'], 'address' => ['required', 'string', 'max:2000'], 'contact_phone' => ['required', 'string', 'max:30', 'regex:/^[0-9+()\-\s]+$/'], 'manager_name' => ['required', 'string', 'max:255'], 'status' => ['required', Rule::in(['active', 'inactive'])]]);
    }
}
