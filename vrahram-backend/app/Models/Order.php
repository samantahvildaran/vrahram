<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Order extends Model
{
    protected $fillable = [
        'customer_id',
        'order_number',
        'status',
        'payment_status',
        'subtotal',
        'total',
        'recipient_name',
        'recipient_mobile',
        'buyer_national_code_encrypted',
        'shipping_province',
        'shipping_city',
        'shipping_postal_code',
        'shipping_address',
        'shipping_plaque',
        'shipping_unit',
        'notes',
        'paid_at',
    ];

    protected $hidden = [
        'buyer_national_code_encrypted',
    ];

    protected function casts(): array
    {
        return [
            'buyer_national_code_encrypted' => 'encrypted',
            'paid_at' => 'datetime',
        ];
    }

    public function customer(): BelongsTo
    {
        return $this->belongsTo(VrahramCustomer::class, 'customer_id');
    }

    public function items(): HasMany
    {
        return $this->hasMany(OrderItem::class);
    }

    public function payments(): HasMany
    {
        return $this->hasMany(Payment::class);
    }
}