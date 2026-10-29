<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Serial;
use App\Models\VerificationLog;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class VerificationController extends Controller
{
    public function token(Request $r): JsonResponse {$d=$r->validate(['token'=>['required','string','min:32','max:128']]);return $this->verify($r,hash('sha256',$d['token']),null);}
    public function serial(Request $r): JsonResponse {$d=$r->validate(['serial_number'=>['required','string','max:64']]);return $this->verify($r,null,strtoupper(trim($d['serial_number'])));}
    private function verify(Request $r,?string $hash,?string $number): JsonResponse
    {
        $q=Serial::query()->select(['id','product_id','serial_number','status','verification_count','activated_at'])->with('product:id,name,sku,description');$serial=$hash?$q->where('verification_token_hash',$hash)->first():$q->where('serial_number',$number)->first();
        $result=!$serial?'invalid':match($serial->status){'active'=>'valid','blocked'=>'blocked','revoked'=>'revoked',default=>'inactive'};
        $fingerprint=hash('sha256',($r->ip()??'').'|'.substr((string)$r->userAgent(),0,500));
        DB::transaction(function()use($serial,$hash,$number,$result,$r,$fingerprint){VerificationLog::create(['serial_id'=>$serial?->id,'token_hash'=>$hash,'serial_number'=>$number??$serial?->serial_number,'result'=>$result,'ip_address'=>$r->ip(),'user_agent'=>substr((string)$r->userAgent(),0,1000),'request_fingerprint'=>$fingerprint,'verified_at'=>now()]);if($serial)$serial->increment('verification_count',1,['last_verified_at'=>now()]);});
        $suspicious=$serial && ($serial->verification_count+1)>=10;
        $payload=['result'=>$result,'is_valid'=>$result==='valid','message'=>match($result){'valid'=>'اصالت محصول تأیید شد.','blocked'=>'این محصول مسدود شده است.','revoked'=>'اعتبار این محصول لغو شده است.','inactive'=>'این محصول هنوز فعال نشده است.',default=>'کد واردشده معتبر نیست.'},'suspicious'=>$suspicious];
        if($serial)$payload['product']=['name'=>$serial->product?->name,'sku'=>$serial->product?->sku,'description'=>$serial->product?->description,'serial_number'=>$serial->serial_number,'activated_at'=>$serial->activated_at];
        return response()->json(['data'=>$payload]);
    }
}
