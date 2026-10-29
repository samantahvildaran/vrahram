<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\ProductCategory;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

class ProductCategoryController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $data=$request->validate(['search'=>['nullable','string','max:100'],'status'=>['nullable',Rule::in(['active','inactive'])],'per_page'=>['nullable','integer','min:1','max:100']]);
        $query=ProductCategory::query()->with('parent:id,name')->withCount(['products','children'])->orderBy('sort_order')->orderBy('name');
        $query->when($data['search']??null,fn($q,$value)=>$q->where(fn($item)=>$item->where('name','like',"%{$value}%")->orWhere('slug','like',"%{$value}%")));
        $query->when($data['status']??null,fn($q,$value)=>$q->where('status',$value));
        return response()->json(['data'=>$query->paginate($data['per_page']??50)->withQueryString()]);
    }

    public function store(Request $request): JsonResponse
    {
        $category=ProductCategory::create($this->validated($request));
        return response()->json(['data'=>$this->full($category)],201);
    }

    public function show(ProductCategory $category): JsonResponse { return response()->json(['data'=>$this->full($category)]); }

    public function update(Request $request,ProductCategory $category): JsonResponse
    {
        $data=$this->validated($request,$category);
        $this->ensureParentIsNotDescendant($category,$data['parent_id']??null);
        $category->update($data);
        return response()->json(['data'=>$this->full($category->fresh())]);
    }

    public function destroy(ProductCategory $category): JsonResponse
    {
        abort_if($category->products()->exists(),422,'این دسته‌بندی دارای محصول است و قابل حذف نیست. ابتدا محصولات را منتقل کنید.');
        abort_if($category->children()->exists(),422,'این دسته‌بندی دارای زیردسته است و قابل حذف نیست. ابتدا زیردسته‌ها را منتقل کنید.');
        $category->delete();
        return response()->json([],204);
    }

    private function full(ProductCategory $category): ProductCategory { return $category->load('parent:id,name')->loadCount(['products','children']); }

    private function validated(Request $request,?ProductCategory $category=null): array
    {
        return $request->validate(['parent_id'=>['nullable','integer','exists:product_categories,id',Rule::notIn([$category?->id])],'name'=>['required','string','max:255'],'slug'=>['required','alpha_dash','max:255',Rule::unique('product_categories')->ignore($category?->id)],'status'=>['required',Rule::in(['active','inactive'])],'sort_order'=>['nullable','integer','min:0']]);
    }

    private function ensureParentIsNotDescendant(ProductCategory $category,?int $parentId): void
    {
        while($parentId){if($parentId===$category->id)throw ValidationException::withMessages(['parent_id'=>'یک زیردسته نمی‌تواند والد دسته‌بندی خودش باشد.']);$parentId=ProductCategory::whereKey($parentId)->value('parent_id');}
    }
}
