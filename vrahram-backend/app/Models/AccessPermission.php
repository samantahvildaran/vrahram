<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

class AccessPermission extends Model
{
    protected $fillable = ['key', 'name'];

    public function roles(): BelongsToMany
    {
        return $this->belongsToMany(AccessRole::class, 'access_permission_role');
    }
}
