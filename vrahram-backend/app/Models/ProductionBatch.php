<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class ProductionBatch extends Model
{
    protected $fillable=['product_id','agency_id','code','planned_quantity','generated_quantity','status','generated_at','activated_at','blocked_at','notes'];
    protected function casts(): array { return ['generated_at'=>'datetime','activated_at'=>'datetime','blocked_at'=>'datetime']; }
    public function product(): BelongsTo { return $this->belongsTo(Product::class); }
    public function agency(): BelongsTo { return $this->belongsTo(Agency::class); }
    public function serials(): HasMany { return $this->hasMany(Serial::class); }
    public function scopeVisibleTo(Builder $q,User $user): Builder { return $user->mustBeScopedToAgency()?$q->where('agency_id',$user->agency_id??0):$q; }
}
