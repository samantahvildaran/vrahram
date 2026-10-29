<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

class Product extends Model
{
    use SoftDeletes;

    protected $fillable = ['product_category_id', 'product_workshop_id', 'sku', 'name', 'description', 'price', 'stock_quantity', 'is_sellable', 'attributes', 'status'];
    protected function casts(): array { return ['attributes' => 'array', 'is_sellable' => 'boolean']; }
    public function category(): BelongsTo { return $this->belongsTo(ProductCategory::class, 'product_category_id'); }
    public function workshop(): BelongsTo { return $this->belongsTo(ProductWorkshop::class, 'product_workshop_id'); }
    public function images(): HasMany { return $this->hasMany(ProductImage::class)->orderBy('sort_order')->orderBy('id'); }
    public function features(): BelongsToMany { return $this->belongsToMany(ProductFeature::class, 'product_feature_values')->withPivot('value')->withTimestamps(); }
    public function batches(): HasMany { return $this->hasMany(ProductionBatch::class); }
    public function serials(): HasMany { return $this->hasMany(Serial::class); }
}
