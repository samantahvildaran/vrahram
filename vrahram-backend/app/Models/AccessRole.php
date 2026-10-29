<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

class AccessRole extends Model
{
    protected $fillable = ['slug', 'name'];

    public function permissions(): BelongsToMany
    {
        return $this->belongsToMany(AccessPermission::class, 'access_permission_role');
    }

    public function users(): BelongsToMany
    {
        return $this->belongsToMany(User::class, 'access_role_user');
    }
}
