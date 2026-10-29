<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Laravel\Sanctum\HasApiTokens;

class VrahramCustomer extends Authenticatable
{
    use HasApiTokens, SoftDeletes;

    protected $table = 'vrahram_customers';

    protected $fillable = [
        'name',
        'mobile',
        'national_code_hash',
        'national_code_encrypted',
        'email',
        'password',
        'mobile_verified_at',
        'status',
    ];

    protected $hidden = [
        'password',
        'national_code_hash',
        'national_code_encrypted',
    ];

    protected function casts(): array
    {
        return [
            'password' => 'hashed',
            'national_code_encrypted' => 'encrypted',
            'mobile_verified_at' => 'datetime',
        ];
    }

    public function serials(): HasMany
    {
        return $this->hasMany(Serial::class, 'customer_id');
    }

    public function orders(): HasMany
    {
        return $this->hasMany(Order::class, 'customer_id');
    }
}