<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

class ProductFeature extends Model
{
    protected $fillable = ['title', 'status', 'sort_order'];

    public function products(): BelongsToMany
    {
        return $this->belongsToMany(Product::class, 'product_feature_values')->withPivot('value')->withTimestamps();
    }
}
