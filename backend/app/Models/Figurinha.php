<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Figurinha extends Model
{
    use HasFactory, SoftDeletes;

    protected $table = 'figurinhas';

    protected $fillable = [
        'seller_id',
        'name',
        'number',
        'selection',
        'position',
        'rarity',
        'condition',
        'price',
        'quantity',
        'image_url',
        'description',
        'status',
        'views_count',
    ];

    protected function casts(): array
    {
        return [
            'price' => 'float',
            'quantity' => 'integer',
            'views_count' => 'integer',
        ];
    }

    public function seller()
    {
        return $this->belongsTo(User::class, 'seller_id');
    }

    public function pedidos()
    {
        return $this->hasMany(Pedido::class);
    }

    public function favoritadosPor()
    {
        return $this->hasMany(Favorito::class);
    }

    public function scopeAtivo($query)
    {
        return $query->where('status', 'ativo')->where('quantity', '>', 0);
    }

    public function scopeSearch($query, string $term)
    {
        return $query->where(function ($q) use ($term) {
            $q->where('name', 'like', "%{$term}%")
              ->orWhere('number', 'like', "%{$term}%")
              ->orWhere('selection', 'like', "%{$term}%")
              ->orWhereHas('seller', fn ($s) => $s->where('name', 'like', "%{$term}%"));
        });
    }
}
