<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

class Agency extends Model
{
    use SoftDeletes;

    protected $fillable = ['code', 'name', 'province', 'city', 'phone', 'mobile', 'email', 'status', 'address'];
    protected function casts(): array { return ['address' => 'array']; }
    public function users(): HasMany { return $this->hasMany(User::class); }
}
