<?php
namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Order;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;

class AdminOrderController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $data = $request->validate([
            'search' => ['nullable', 'string', 'max:255'],
            'status' => ['nullable', Rule::in(['pending','processing','shipped','completed','cancelled'])],
            'payment_status' => ['nullable', Rule::in(['unpaid','paid','failed','refunded'])],
            'page' => ['nullable','integer','min:1'],
        ]);
        $query = Order::query()->with('customer:id,name,mobile')->withCount('items');
        if ($search = trim($data['search'] ?? '')) {
            $query->where(fn($q) => $q->where('order_number','like',"%{$search}%")->orWhere('recipient_name','like',"%{$search}%")->orWhere('recipient_mobile','like',"%{$search}%"));
        }
        foreach (['status','payment_status'] as $field) {
            if (!empty($data[$field])) $query->where($field,$data[$field]);
        }
        return response()->json(['data'=>$query->latest('id')->paginate(20)]);
    }

    public function show(Order $order): JsonResponse
    {
        return response()->json(['data'=>$order->load('customer:id,name,mobile','items','payments')]);
    }

    public function updateStatus(Request $request, Order $order): JsonResponse
    {
        $data = $request->validate([
            'status'=>['required',Rule::in(['cancelled','shipped','completed'])],
            'expected_status'=>['required','string'],
        ]);
        DB::transaction(function () use ($order,$data) {
            $current = Order::query()->lockForUpdate()->findOrFail($order->id);
            abort_unless($current->status === $data['expected_status'],409,'وضعیت سفارش تغییر کرده است؛ صفحه را تازه‌سازی کنید.');
            $next = match (true) {
                $current->status === 'pending' && in_array($current->payment_status,['unpaid','failed'],true) => ['cancelled'],
                $current->status === 'processing' && $current->payment_status === 'paid' => ['shipped'],
                $current->status === 'shipped' && $current->payment_status === 'paid' => ['completed'],
                default => [],
            };
            abort_unless(in_array($data['status'],$next,true),422,'این تغییر وضعیت برای سفارش مجاز نیست.');
            $current->update(['status'=>$data['status']]);
        });
        return response()->json(['data'=>$order->fresh()->load('customer:id,name,mobile','items','payments')]);
    }
}
