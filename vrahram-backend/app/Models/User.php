<?php

namespace App\Models;

use Illuminate\Foundation\Auth\User as Authenticatable;
use Laravel\Sanctum\HasApiTokens;
use Illuminate\Notifications\Notifiable;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class User extends Authenticatable
{
    use HasApiTokens, Notifiable;

    protected $fillable = [
        'username',  // 🔥 اضافه شد
        'mobile',
        'password',
        'name',
        'email',
        'avatar',
        'has_password',
        'is_admin',
        'notifications_count',
        'inbox_count',
        'last_login',
        'agency_id',
    ];


    public function agency(): BelongsTo
    {
        return $this->belongsTo(Agency::class);
    }

    public function roles(): BelongsToMany
    {
        return $this->belongsToMany(AccessRole::class, 'access_role_user');
    }

    public function isSuperAdmin(): bool
    {
        return $this->roles()->where('slug', 'super_admin')->exists();
    }

    public function hasRole(string $role): bool
    {
        return $this->roles()->where('slug', $role)->exists();
    }

    public function mustBeScopedToAgency(): bool
    {
        return !$this->isSuperAdmin() && $this->hasRole('agency');
    }

    public function permissionKeys(): array
    {
        if ($this->isSuperAdmin()) {
            return ['*'];
        }

        return $this->roles()
            ->with('permissions:id,key')
            ->get()
            ->flatMap(fn (AccessRole $role) => $role->permissions->pluck('key'))
            ->unique()
            ->values()
            ->all();
    }

    public function hasPermission(string $permission): bool
    {
        return $this->isSuperAdmin() || in_array($permission, $this->permissionKeys(), true);
    }

}
