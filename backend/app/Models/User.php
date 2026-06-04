<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;

class User extends Authenticatable
{
    use HasApiTokens, HasFactory, Notifiable, SoftDeletes;

    protected $fillable = [
        'name',
        'email',
        'password',
        'role',
        'status',
        'avatar',
        'rating',
        'sales_count',
        'is_verified',
    ];

    protected $hidden = [
        'password',
        'remember_token',
    ];

    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
            'is_verified' => 'boolean',
            'rating' => 'float',
            'sales_count' => 'integer',
        ];
    }

    public function figurinhas()
    {
        return $this->hasMany(Figurinha::class, 'seller_id');
    }

    public function pedidosComoComprador()
    {
        return $this->hasMany(Pedido::class, 'buyer_id');
    }

    public function pedidosComoVendedor()
    {
        return $this->hasMany(Pedido::class, 'seller_id');
    }

    public function negociacoes()
    {
        return $this->hasMany(Negociacao::class, 'buyer_id')
            ->orWhere('seller_id', $this->id);
    }

    public function faltantes()
    {
        return $this->hasMany(Faltante::class);
    }

    public function favoritos()
    {
        return $this->hasMany(Favorito::class);
    }

    public function isAdmin(): bool
    {
        return $this->role === 'admin';
    }

    public function isSeller(): bool
    {
        return in_array($this->role, ['vendedor', 'ambos']);
    }

    public function isBuyer(): bool
    {
        return in_array($this->role, ['comprador', 'ambos']);
    }

    public function isActive(): bool
    {
        return $this->status === 'ativo';
    }
}
