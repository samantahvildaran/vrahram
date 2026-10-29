<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Agency;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class AgencyController extends Controller
{
    public function publicIndex(): JsonResponse
    {
        $agencies = Agency::query()
            ->where('status', 'active')
            ->whereNotNull('province')
            ->whereNotNull('city')
            ->select(['id', 'name', 'province', 'city', 'address', 'phone', 'mobile'])
            ->orderBy('province')->orderBy('city')->orderBy('name')
            ->get()
            ->map(fn (Agency $agency) => [
                'id' => $agency->id,
                'name' => $agency->name,
                'province' => $agency->province,
                'city' => $agency->city,
                'address' => is_array($agency->address) ? implode('، ', array_filter($agency->address)) : $agency->address,
                'phone' => $agency->phone,
                'mobile' => $agency->mobile,
            ]);

        return response()->json(['data' => $agencies]);
    }
    public function index(Request $request): JsonResponse
    {
        $data=$request->validate(['search'=>['nullable','string','max:100'],'status'=>['nullable',Rule::in(['active','inactive'])],'per_page'=>['nullable','integer','min:1','max:100']]);
        $query=$this->visible($request)->withCount('users')->orderByDesc('id');
        $query->when($data['search']??null,fn($q,$v)=>$q->where(fn($x)=>$x->where('name','like',"%{$v}%")->orWhere('code','like',"%{$v}%")->orWhere('mobile','like',"%{$v}%")));
        $query->when($data['status']??null,fn($q,$v)=>$q->where('status',$v));
        return response()->json(['data'=>$query->paginate($data['per_page']??20)->withQueryString()]);
    }
    public function store(Request $request): JsonResponse { abort_if($request->user()->mustBeScopedToAgency(),403); $agency=Agency::create($this->validated($request)); return response()->json(['data'=>$agency],201); }
    public function show(Request $request, int $agency): JsonResponse { return response()->json(['data'=>$this->visible($request)->withCount('users')->findOrFail($agency)]); }
    public function profile(Request $request): JsonResponse { return response()->json(['data'=>$this->visible($request)->withCount('users')->findOrFail($request->user()->agency_id)]); }
    public function update(Request $request, int $agency): JsonResponse { $item=$this->visible($request)->findOrFail($agency); $item->update($this->validated($request,$item)); return response()->json(['data'=>$item->fresh()]); }
    public function updateProfile(Request $request): JsonResponse { return $this->update($request, (int) $request->user()->agency_id); }
    public function destroy(Request $request, int $agency): JsonResponse { abort_if($request->user()->mustBeScopedToAgency(),403); $item=$this->visible($request)->findOrFail($agency); abort_if($item->users()->exists(),422,'نمایندگی دارای کاربر قابل حذف نیست.'); $item->delete(); return response()->json([],204); }
    private function visible(Request $request): Builder { $q=Agency::query(); return $request->user()->mustBeScopedToAgency() ? $q->whereKey($request->user()->agency_id ?? 0) : $q; }
    private function validated(Request $request, ?Agency $agency=null): array { return $request->validate(['code'=>['required','string','max:32','regex:/^[A-Za-z0-9_-]+$/',Rule::unique('agencies')->ignore($agency?->id)],'name'=>['required','string','max:255','regex:/.*\S.*/u'],'province'=>['required','string','max:100','regex:/.*\S.*/u'],'city'=>['required','string','max:100','regex:/.*\S.*/u'],'phone'=>['nullable','string','max:32'],'mobile'=>['nullable','regex:/^09[0-9]{9}$/',Rule::unique('agencies','mobile')->ignore($agency?->id)],'email'=>['nullable','email','max:255',Rule::unique('agencies','email')->ignore($agency?->id)],'status'=>['required',Rule::in(['active','inactive'])],'address'=>['nullable']]); }
}
