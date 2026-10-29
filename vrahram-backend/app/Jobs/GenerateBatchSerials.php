<?php

namespace App\Jobs;

use App\Models\ProductionBatch;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Support\Facades\Crypt;
use Illuminate\Support\Facades\DB;
use Throwable;

class GenerateBatchSerials implements ShouldQueue
{
    use Queueable;
    public int $tries=3;
    public int $timeout=120;
    public function __construct(public int $batchId) {}
    public function handle(): void
    {
        $batch=ProductionBatch::findOrFail($this->batchId);
        if($batch->status!=='generating') return;
        $remaining=$batch->planned_quantity-$batch->generated_quantity;
        while($remaining>0){
            $size=min(500,$remaining);
            DB::transaction(function() use($batch,$size){
                $rows=[];$now=now();$tokens=[];$serialNumbers=[];
                for($i=0;$i<$size;$i++){
                    do{$token=rtrim(strtr(base64_encode(random_bytes(32)),'+/','-_'),'=');$hash=hash('sha256',$token);}while(isset($tokens[$hash]));
                    do{$serial='VR-'.strtoupper(bin2hex(random_bytes(8)));}while(isset($serialNumbers[$serial]));
                    $tokens[$hash]=true;$serialNumbers[$serial]=true;
                    $rows[]=['production_batch_id'=>$batch->id,'product_id'=>$batch->product_id,'agency_id'=>$batch->agency_id,'serial_number'=>$serial,'verification_token_hash'=>$hash,'verification_token_ciphertext'=>Crypt::encryptString($token),'status'=>'pending','created_at'=>$now,'updated_at'=>$now];
                }
                DB::table('serials')->insert($rows);$batch->increment('generated_quantity',$size);
            });
            $remaining-=$size;
        }
        $batch->refresh()->update(['status'=>'generated','generated_at'=>now()]);
    }
    public function failed(Throwable $e): void { ProductionBatch::whereKey($this->batchId)->where('status','generating')->update(['status'=>'draft']); }
}
