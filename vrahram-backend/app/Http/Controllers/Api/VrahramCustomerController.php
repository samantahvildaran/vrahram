<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\VrahramCustomer;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class VrahramCustomerController extends Controller
{
    public function index(Request $request): JsonResponse { $d=$request->validate(['search'=>['nullable','string','max:100'],'status'=>['nullable',Rule::in(['active','inactive'])],'per_page'=>['nullable','integer','min:1','max:100']]); $q=VrahramCustomer::query()->withCount('serials')->orderByDesc('id'); $q->when($d['search']??null,fn($x,$v)=>$x->where(fn($y)=>$y->where('name','like',"%{$v}%")->orWhere('mobile','like',"%{$v}%")->orWhere('email','like',"%{$v}%"))); $q->when($d['status']??null,fn($x,$v)=>$x->where('status',$v)); return response()->json(['data'=>$q->paginate($d['per_page']??20)->withQueryString()]); }
    public function store(Request $r): JsonResponse { $x=VrahramCustomer::create($this->validated($r)); return response()->json(['data'=>$x],201); }
    public function show(VrahramCustomer $customer): JsonResponse { return response()->json(['data'=>$customer->loadCount('serials')->load(['serials'=>fn($q)=>$q->select('id','customer_id','serial_number','status','created_at')->latest()->limit(20)])]); }
    public function update(Request $r,VrahramCustomer $customer): JsonResponse { $customer->update($this->validated($r,$customer)); return response()->json(['data'=>$customer->fresh()]); }
    public function destroy(VrahramCustomer $customer): JsonResponse { $customer->delete(); return response()->json([],204); }
    private function validated(Request $r,?VrahramCustomer $c=null): array { return $r->validate(['name'=>['required','string','max:255'],'mobile'=>['nullable','string','max:20',Rule::unique('vrahram_customers')->ignore($c?->id)],'email'=>['nullable','email','max:255',Rule::unique('vrahram_customers')->ignore($c?->id)],'status'=>['required',Rule::in(['active','inactive'])]]); }
}
