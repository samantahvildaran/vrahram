<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Models\Payment;
use App\Models\Product;
use App\Models\VrahramCustomer;
use App\Services\MeliPayamakService;
use App\Services\MellatPaymentService;
use App\Services\SettingService;
use App\Support\IranianNationalCode;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class OrderController extends Controller
{
  public function __construct(
    private MellatPaymentService $mellat,
    private MeliPayamakService $sms,
  ) {}

  public function index(Request $request): JsonResponse
  {
    return response()->json([
      'data' => Order::query()
        ->where('customer_id', $request->user()->id)
        ->with('items')
        ->latest()
        ->paginate(20),
    ]);
  }

  public function show(Request $request, Order $order): JsonResponse
  {
    abort_unless($order->customer_id === $request->user()->id, 404);

    return response()->json([
      'data' => $order->load('items', 'payments'),
    ]);
  }

  public function checkout(Request $request): JsonResponse
  {
    $data = $request->validate([
      'items' => ['required', 'array', 'min:1', 'max:50'],
      'items.*.product_id' => ['required', 'integer'],
      'items.*.quantity' => ['required', 'integer', 'min:1', 'max:100'],
      'recipient_name' => ['required', 'string', 'max:255', 'regex:/.*\S.*/u'],
      'recipient_mobile' => ['required', 'regex:/^09[0-9]{9}$/'],
      'national_code' => ['required', new IranianNationalCode],
      'shipping_province' => ['required', 'string', 'max:100', 'regex:/.*\S.*/u'],
      'shipping_city' => ['required', 'string', 'max:100', 'regex:/.*\S.*/u'],
      'shipping_postal_code' => ['required', 'regex:/^[0-9]{10}$/'],
      'shipping_address' => ['required', 'string', 'max:3000', 'regex:/.*\S.*/u'],
      'shipping_plaque' => ['required', 'string', 'max:20'],
      'shipping_unit' => ['nullable', 'string', 'max:20'],
      'notes' => ['nullable', 'string', 'max:3000'],
    ]);

    $order = DB::transaction(function () use ($request, $data) {
      $customer = VrahramCustomer::query()
        ->lockForUpdate()
        ->findOrFail($request->user()->id);

      $nationalCode = IranianNationalCode::normalize(
        $data['national_code'],
      );
      $nationalCodeHash = IranianNationalCode::hash($nationalCode);

      if (
        $customer->national_code_hash &&
        ! hash_equals(
          $customer->national_code_hash,
          $nationalCodeHash,
        )
      ) {
        abort(
          422,
          'کد ملی با اطلاعات ثبت‌شده این حساب مطابقت ندارد.',
        );
      }

      $belongsToAnotherCustomer = VrahramCustomer::withTrashed()
        ->where('national_code_hash', $nationalCodeHash)
        ->where('id', '!=', $customer->id)
        ->exists();

      abort_if(
        $belongsToAnotherCustomer,
        422,
        'این کد ملی قبلاً برای حساب دیگری ثبت شده است.',
      );

      if (! $customer->national_code_hash) {
        $customer->update([
          'national_code_hash' => $nationalCodeHash,
          'national_code_encrypted' => $nationalCode,
        ]);
      }

      $ids = collect($data['items'])->pluck('product_id');

      $products = Product::query()
        ->whereIn('id', $ids)
        ->where('status', 'active')
        ->where('is_sellable', true)
        ->lockForUpdate()
        ->get()
        ->keyBy('id');

      $subtotal = 0;
      $lines = [];

      foreach ($data['items'] as $item) {
        $product = $products->get($item['product_id']);

        abort_unless(
          $product && $product->price > 0,
          422,
          'یکی از محصولات قابل خرید نیست.',
        );

        abort_if(
          $product->stock_quantity < $item['quantity'],
          422,
          "موجودی {$product->name} کافی نیست.",
        );

        $lineTotal = $product->price * $item['quantity'];
        $subtotal += $lineTotal;

        $lines[] = [
          'product_id' => $product->id,
          'product_name' => $product->name,
          'product_sku' => $product->sku,
          'unit_price' => $product->price,
          'quantity' => $item['quantity'],
          'line_total' => $lineTotal,
        ];
      }

      $order = Order::create([
        'customer_id' => $customer->id,
        'order_number' => 'VR'
          . now()->format('ymd')
          . str_pad(
            (string) random_int(1, 999999),
            6,
            '0',
            STR_PAD_LEFT,
          ),
        'status' => 'pending',
        'payment_status' => 'unpaid',
        'subtotal' => $subtotal,
        'total' => $subtotal,
        'recipient_name' => trim($data['recipient_name']),
        'recipient_mobile' => $data['recipient_mobile'],
        'buyer_national_code_encrypted' => $nationalCode,
        'shipping_province' => trim($data['shipping_province']),
        'shipping_city' => trim($data['shipping_city']),
        'shipping_postal_code' => $data['shipping_postal_code'],
        'shipping_address' => trim($data['shipping_address']),
        'shipping_plaque' => trim($data['shipping_plaque']),
        'shipping_unit' => isset($data['shipping_unit'])
          ? trim($data['shipping_unit'])
          : null,
        'notes' => isset($data['notes'])
          ? trim($data['notes'])
          : null,
      ]);

      $order->items()->createMany($lines);

      return $order;
    });

    return response()->json([
      'data' => $order->load('items'),
    ], 201);
  }

  public function pay(Request $request, Order $order): JsonResponse
  {
    abort_unless($order->customer_id === $request->user()->id, 404);
    abort_if(
      $order->payment_status === 'paid',
      422,
      'این سفارش قبلاً پرداخت شده است.',
    );
    abort_unless(
      $order->status === 'pending' && in_array($order->payment_status, ['unpaid', 'failed'], true),
      422,
      'این سفارش در وضعیت فعلی قابل پرداخت نیست.',
    );

    $payment = Payment::create([
      'order_id' => $order->id,
      'amount' => $order->total,
      'bank_order_id' => (int) (
        now()->format('ymdHis')
        . str_pad(
          (string) ($order->id % 1000),
          3,
          '0',
          STR_PAD_LEFT,
        )
      ),
      'status' => 'initiated',
    ]);

    if ($this->mellat->testMode()) {
      $this->markPaid($payment, 'TEST-' . $payment->id);

      return response()->json([
        'data' => [
          'status' => 'paid',
          'order_id' => $order->id,
          'test_mode' => true,
        ],
      ]);
    }

    $callback = (string) SettingService::get(
      'payment.mellat.callback_url',
      'https://api.vrahram.com/api/payments/mellat/callback',
    );

    if (! $callback) {
      $callback =
        'https://api.vrahram.com/api/payments/mellat/callback';
    }

    $ref = $this->mellat->pay(
      $payment->bank_order_id,
      $payment->amount,
      $callback,
      $order->recipient_mobile,
    );

    $payment->update([
      'ref_id' => $ref,
      'status' => 'redirected',
    ]);

    return response()->json([
      'data' => [
        'status' => 'redirect',
        'gateway_url' => $this->mellat->gatewayUrl(),
        'ref_id' => $ref,
      ],
    ]);
  }

  public function callback(Request $request): RedirectResponse
  {
    $data = $request->only([
      'RefId',
      'ResCode',
      'SaleOrderId',
      'SaleReferenceId',
      'CardHolderPan',
    ]);

    $payment = Payment::where(
      'bank_order_id',
      $data['SaleOrderId'] ?? 0,
    )->first();

    $customerUrl = rtrim(
      (string) config(
        'app.customer_url',
        env(
          'VRAHRAM_CUSTOMER_URL',
          'http://localhost:5174',
        ),
      ),
      '/',
    );

    if (
      ! $payment ||
      ! hash_equals(
        (string) $payment->ref_id,
        (string) ($data['RefId'] ?? ''),
      )
    ) {
      return redirect(
        $customerUrl . '/payment/result?status=failed',
      );
    }

    $payment->update([
      'res_code' => $data['ResCode'] ?? null,
      'sale_reference_id' => $data['SaleReferenceId'] ?? null,
      'card_holder_pan' => $data['CardHolderPan'] ?? null,
      'raw_response' => $data,
    ]);

    if (($data['ResCode'] ?? '') !== '0') {
      $payment->update(['status' => 'failed']);

      return redirect(
        $customerUrl
          . '/payment/result?status=failed&order='
          . $payment->order_id,
      );
    }

    try {
      if (
        ! $this->mellat->verify(
          $payment->bank_order_id,
          (string) $data['SaleReferenceId'],
        ) ||
        ! $this->mellat->settle(
          $payment->bank_order_id,
          (string) $data['SaleReferenceId'],
        )
      ) {
        throw new \RuntimeException('verify/settle failed');
      }

      $this->markPaid(
        $payment,
        (string) $data['SaleReferenceId'],
      );

      return redirect(
        $customerUrl
          . '/payment/result?status=paid&order='
          . $payment->order_id,
      );
    } catch (\Throwable) {
      $payment->update([
        'status' => 'verification_failed',
      ]);

      return redirect(
        $customerUrl
          . '/payment/result?status=failed&order='
          . $payment->order_id,
      );
    }
  }

  private function markPaid(
    Payment $payment,
    string $reference,
  ): void {
    DB::transaction(function () use ($payment, $reference) {
      $payment->refresh();

      if ($payment->status === 'paid') {
        return;
      }

      $order = $payment
        ->order()
        ->with('items')
        ->lockForUpdate()
        ->firstOrFail();

      foreach ($order->items as $item) {
        $affected = Product::query()
          ->whereKey($item->product_id)
          ->where(
            'stock_quantity',
            '>=',
            $item->quantity,
          )
          ->decrement(
            'stock_quantity',
            $item->quantity,
          );

        abort_unless(
          $affected,
          422,
          'موجودی محصول کافی نیست.',
        );
      }

      $payment->update([
        'status' => 'paid',
        'sale_reference_id' => $reference,
        'paid_at' => now(),
      ]);

      $order->update([
        'status' => 'processing',
        'payment_status' => 'paid',
        'paid_at' => now(),
      ]);
    });

    $pattern = (string) SettingService::get(
      'sms.order_paid_pattern',
      '',
    );

    if ($pattern) {
      $this->sms->sendPattern(
        $payment->order->recipient_mobile,
        $pattern,
        [
          'order' => $payment->order->order_number,
        ],
      );
    }
  }
}
