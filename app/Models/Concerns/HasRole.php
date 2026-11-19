<?php

namespace App\Models\Concerns;

use App\Enums\UserRole;

/**
 * Tambahkan "use HasRole;" pada model User.
 *
 * Method initializeHasRole() dipanggil otomatis oleh Eloquent, sehingga kolom role
 * otomatis masuk $fillable dan di-cast ke enum UserRole tanpa mengubah properti User.
 */
trait HasRole
{
    public function initializeHasRole(): void
    {
        $this->mergeFillable(['role']);
        $this->mergeCasts(['role' => UserRole::class]);
    }

    public function isAdmin(): bool
    {
        return $this->role === UserRole::Admin;
    }

    public function hasRole(string ...$roles): bool
    {
        return in_array($this->role?->value, $roles, true);
    }
}
