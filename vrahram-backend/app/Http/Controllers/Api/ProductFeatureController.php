<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\ProductFeature;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class ProductFeatureController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $data=$request->validate(['search'=>['nullable','string','max:100'],'status'=>['nullable',Rule::in(['active','inactive'])],'per_page'=>['nullable','integer','min:1','max:1000']]);
        $query=ProductFeature::query()->withCount('products')->orderBy('sort_order')->orderBy('title');
        $query->when($data['search']??null,fn($q,$v)=>$q->where('title','like',"%{$v}%"));
        $query->when($data['status']??null,fn($q,$v)=>$q->where('status',$v));
        return response()->json(['data'=>$query->paginate($data['per_page']??50)->withQueryString()]);
    }
    public function store(Request $request): JsonResponse { return response()->json(['data'=>ProductFeature::create($this->validated($request))],201); }
    public function show(ProductFeature $feature): JsonResponse { return response()->json(['data'=>$feature->loadCount('products')]); }
    public function update(Request $request, ProductFeature $feature): JsonResponse { $feature->update($this->validated($request,$feature)); return response()->json(['data'=>$feature->fresh()]); }
    public function destroy(ProductFeature $feature): JsonResponse { abort_if($feature->products()->exists(),422,'ویژگی استفاده‌شده در محصولات قابل حذف نیست.');$feature->delete();return response()->json([],204); }
    private function validated(Request $request,?ProductFeature $feature=null): array { return $request->validate(['title'=>['required','string','max:255',Rule::unique('product_features')->ignore($feature?->id)],'status'=>['required',Rule::in(['active','inactive'])],'sort_order'=>['nullable','integer','min:0']]); }
}
