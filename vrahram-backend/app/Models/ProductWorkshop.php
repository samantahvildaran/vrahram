<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class ProductWorkshop extends Model
{
    protected $fillable = ['name', 'code', 'address', 'contact_phone', 'manager_name', 'status'];

    public function products(): HasMany
    {
        return $this->hasMany(Product::class);
    }
}
