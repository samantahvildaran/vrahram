<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Serial extends Model
{
    protected $fillable = [
        'production_batch_id', 'product_id', 'agency_id', 'customer_id',
        'serial_number', 'verification_token_hash', 'verification_token_ciphertext', 'status', 'verification_count', 'last_verified_at',
        'activated_at', 'blocked_at', 'revoked_at',
    ];

    protected function casts(): array
    {
        return [
            'activated_at' => 'datetime',
            'blocked_at' => 'datetime',
            'revoked_at' => 'datetime',
            'last_verified_at' => 'datetime',
        ];
    }

    public function agency(): BelongsTo
    {
        return $this->belongsTo(Agency::class);
    }

    public function product(): BelongsTo { return $this->belongsTo(Product::class); }
    public function batch(): BelongsTo { return $this->belongsTo(ProductionBatch::class, 'production_batch_id'); }

    /** Apply the server-side agency boundary; a request can never choose an agency. */
    public function scopeVisibleTo(Builder $query, User $user): Builder
    {
        if (!$user->mustBeScopedToAgency()) {
            return $query;
        }

        // An agency-role account without an agency must never receive global data.
        return $query->where('agency_id', $user->agency_id ?? 0);
    }
}
