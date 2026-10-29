<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\AccessRole;
use App\Models\User;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rule;

class AgencyUserController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $data=$request->validate(['search'=>['nullable','string','max:100'],'agency_id'=>['nullable','integer','exists:agencies,id'],'per_page'=>['nullable','integer','min:1','max:100']]);
        $q=$this->visible($request)->with('agency:id,name,code')->whereHas('roles',fn($r)=>$r->where('slug','agency'))->orderByDesc('id');
        if (!$request->user()->mustBeScopedToAgency()) $q->when($data['agency_id']??null,fn($x,$v)=>$x->where('agency_id',$v));
        $q->when($data['search']??null,fn($x,$v)=>$x->where(fn($y)=>$y->where('name','like',"%{$v}%")->orWhere('mobile','like',"%{$v}%")->orWhere('email','like',"%{$v}%")));
        return response()->json(['data'=>$q->paginate($data['per_page']??20)->withQueryString()]);
    }
    public function store(Request $request): JsonResponse
    {
        $data=$this->validated($request); $agencyId=$this->agencyId($request,$data);
        $user=DB::transaction(function() use($data,$agencyId){ $user=User::create(['agency_id'=>$agencyId,'name'=>$data['name'],'mobile'=>$data['mobile'],'email'=>$data['email']??null,'password'=>Hash::make($data['password'])]); $role=AccessRole::firstOrCreate(['slug'=>'agency'],['name'=>'نمایندگی']); $user->roles()->sync([$role->id]); return $user; });
        return response()->json(['data'=>$user->load('agency:id,name,code')],201);
    }
    public function update(Request $request, int $user): JsonResponse
    {
        $item=$this->visible($request)->whereHas('roles',fn($q)=>$q->where('slug','agency'))->findOrFail($user); $data=$this->validated($request,$item); $data['agency_id']=$this->agencyId($request,$data); if(isset($data['password'])) $data['password']=Hash::make($data['password']); else unset($data['password']); $item->update($data); return response()->json(['data'=>$item->fresh()->load('agency:id,name,code')]);
    }
    public function destroy(Request $request, int $user): JsonResponse { $item=$this->visible($request)->whereHas('roles',fn($q)=>$q->where('slug','agency'))->findOrFail($user); abort_if($item->is($request->user()),422,'حذف کاربر جاری مجاز نیست.'); $item->tokens()->delete(); $item->delete(); return response()->json([],204); }
    private function visible(Request $request): Builder { $q=User::query(); return $request->user()->mustBeScopedToAgency()?$q->where('agency_id',$request->user()->agency_id??0):$q; }
    private function agencyId(Request $request,array $data): int { if($request->user()->mustBeScopedToAgency()) return (int)($request->user()->agency_id?:abort(403)); return (int)$data['agency_id']; }
    private function validated(Request $request,?User $user=null): array { return $request->validate(['agency_id'=>['nullable','integer','exists:agencies,id',Rule::requiredIf(!$request->user()->mustBeScopedToAgency())],'name'=>['required','string','max:255','regex:/.*\S.*/u'],'mobile'=>['required','regex:/^09[0-9]{9}$/',Rule::unique('users','mobile')->ignore($user?->id)],'email'=>['nullable','email','max:255',Rule::unique('users','email')->ignore($user?->id)],'password'=>[$user?'nullable':'required','string','min:8']]); }
}
