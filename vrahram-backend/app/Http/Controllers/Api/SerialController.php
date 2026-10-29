<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Serial;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Crypt;

class SerialController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'status' => ['nullable', 'in:pending,active,blocked,revoked'],
            'per_page' => ['nullable', 'integer', 'min:1', 'max:100'],
        ]);

        $query = Serial::query()
            ->select(['id', 'production_batch_id', 'product_id', 'agency_id', 'serial_number', 'status', 'activated_at', 'created_at'])
            ->visibleTo($request->user())
            ->orderByDesc('id');

        if (isset($validated['status'])) {
            $query->where('status', $validated['status']);
        }

        return response()->json([
            'data' => $query->cursorPaginate($validated['per_page'] ?? 50),
        ]);
    }

    public function show(Request $request, int $serial): JsonResponse
    {
        $record = Serial::query()
            ->select(['id', 'production_batch_id', 'product_id', 'agency_id', 'serial_number', 'status', 'activated_at', 'created_at'])
            ->visibleTo($request->user())
            ->findOrFail($serial);

        return response()->json(['data' => $record]);
    }

    public function updateStatus(Request $request, int $serial): JsonResponse
    {
        $data=$request->validate(['status'=>['required','in:active,blocked,revoked']]);
        $record=Serial::query()->visibleTo($request->user())->findOrFail($serial);
        abort_if($record->status==='revoked',422,'سریال لغوشده قابل تغییر نیست.');
        $now=now();
        $record->update(['status'=>$data['status'],'activated_at'=>$data['status']==='active'?($record->activated_at??$now):$record->activated_at,'blocked_at'=>$data['status']==='blocked'?$now:null,'revoked_at'=>$data['status']==='revoked'?$now:null]);
        return response()->json(['data'=>$record->fresh()]);
    }

    public function printData(Request $request): JsonResponse
    {
        $data=$request->validate(['batch_id'=>['required','integer','exists:production_batches,id'],'limit'=>['nullable','integer','min:1','max:2000']]);
        $rows=Serial::query()->visibleTo($request->user())->where('production_batch_id',$data['batch_id'])->select(['id','serial_number','verification_token_ciphertext','status'])->orderBy('id')->limit($data['limit']??500)->get()->map(function(Serial $serial){$token=Crypt::decryptString($serial->verification_token_ciphertext);return ['id'=>$serial->id,'serial_number'=>$serial->serial_number,'status'=>$serial->status,'verification_url'=>rtrim(config('app.customer_url',env('VRAHRAM_CUSTOMER_URL','http://localhost:5174')),'/').'/verify/'.$token];});
        return response()->json(['data'=>$rows]);
    }
}
