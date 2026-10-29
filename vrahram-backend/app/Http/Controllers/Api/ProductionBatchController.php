<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Jobs\GenerateBatchSerials;
use App\Models\ProductionBatch;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;

class ProductionBatchController extends Controller
{
    public function index(Request $r): JsonResponse { $d=$r->validate(['search'=>['nullable','string','max:100'],'status'=>['nullable',Rule::in(['draft','generating','generated','active','blocked'])],'product_id'=>['nullable','integer','exists:products,id'],'per_page'=>['nullable','integer','min:1','max:100']]);$q=ProductionBatch::query()->visibleTo($r->user())->with(['product:id,name,sku','agency:id,name,code'])->orderByDesc('id');$q->when($d['search']??null,fn($x,$v)=>$x->where('code','like',"%{$v}%"));$q->when($d['status']??null,fn($x,$v)=>$x->where('status',$v));$q->when($d['product_id']??null,fn($x,$v)=>$x->where('product_id',$v));return response()->json(['data'=>$q->paginate($d['per_page']??20)->withQueryString()]); }
    public function store(Request $r): JsonResponse { $d=$this->validated($r);$d['agency_id']=$r->user()->mustBeScopedToAgency()?$r->user()->agency_id:($d['agency_id']??null);abort_if($r->user()->mustBeScopedToAgency()&&!$d['agency_id'],403);$x=ProductionBatch::create($d);return response()->json(['data'=>$x->load('product:id,name,sku','agency:id,name,code')],201); }
    public function show(Request $r,int $batch): JsonResponse {return response()->json(['data'=>ProductionBatch::query()->visibleTo($r->user())->with(['product:id,name,sku','agency:id,name,code'])->findOrFail($batch)]);}
    public function update(Request $r,int $batch): JsonResponse {$x=ProductionBatch::query()->visibleTo($r->user())->findOrFail($batch);abort_unless($x->status==='draft',422,'فقط سری تولید پیش‌نویس قابل ویرایش است.');$d=$this->validated($r,$x);if($r->user()->mustBeScopedToAgency())$d['agency_id']=$r->user()->agency_id;$x->update($d);return response()->json(['data'=>$x->fresh()]);}
    public function destroy(Request $r,int $batch): JsonResponse {$x=ProductionBatch::query()->visibleTo($r->user())->findOrFail($batch);abort_unless($x->status==='draft'&&$x->generated_quantity===0,422,'فقط پیش‌نویس خالی قابل حذف است.');$x->delete();return response()->json([],204);}
    public function generate(Request $r,int $batch): JsonResponse {$x=ProductionBatch::query()->visibleTo($r->user())->findOrFail($batch);$changed=ProductionBatch::whereKey($x->id)->where('status','draft')->update(['status'=>'generating']);abort_unless($changed===1,422,'این سری تولید قابل تولید نیست.');if(config('vrahram.batch_generation_async')){GenerateBatchSerials::dispatch($x->id);return response()->json(['data'=>$x->fresh(),'message'=>'تولید سریال در صف قرار گرفت.'],202);}GenerateBatchSerials::dispatchSync($x->id);return response()->json(['data'=>$x->fresh(),'message'=>'تولید سریال با موفقیت انجام شد.']);}
    public function activate(Request $r,int $batch): JsonResponse {return $this->transition($r,$batch,['generated','blocked'],'active');}
    public function block(Request $r,int $batch): JsonResponse {return $this->transition($r,$batch,['generated','active'],'blocked');}
    private function transition(Request $r,int $id,array $from,string $to): JsonResponse {$x=ProductionBatch::query()->visibleTo($r->user())->findOrFail($id);abort_unless(in_array($x->status,$from,true),422,'تغییر وضعیت مجاز نیست.');DB::transaction(function()use($x,$to){$now=now();$x->update(['status'=>$to,'activated_at'=>$to==='active'?$now:$x->activated_at,'blocked_at'=>$to==='blocked'?$now:null]);$x->serials()->whereNotIn('status',['revoked'])->update(['status'=>$to==='active'?'active':'blocked','activated_at'=>$to==='active'?$now:DB::raw('activated_at'),'blocked_at'=>$to==='blocked'?$now:null]);});return response()->json(['data'=>$x->fresh()]);}
    private function validated(Request $r,?ProductionBatch $b=null): array{return $r->validate(['product_id'=>['required','integer','exists:products,id'],'agency_id'=>['nullable','integer','exists:agencies,id'],'code'=>['required','string','max:64',Rule::unique('production_batches')->ignore($b?->id)],'planned_quantity'=>['required','integer','min:1','max:1000000'],'notes'=>['nullable','string','max:5000']]);}
}
