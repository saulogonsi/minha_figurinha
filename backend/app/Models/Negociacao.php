<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Negociacao extends Model
{
    use HasFactory, SoftDeletes;

    protected $table = 'negociacoes';

    protected $fillable = [
        'buyer_id',
        'seller_id',
        'figurinha_id',
        'figurinha_name',
        'figurinha_number',
        'figurinha_selection',
        'figurinha_price',
        'current_offer',
        'status',
        'last_message',
    ];

    protected function casts(): array
    {
        return [
            'figurinha_price' => 'float',
            'current_offer' => 'float',
        ];
    }

    public function buyer()
    {
        return $this->belongsTo(User::class, 'buyer_id');
    }

    public function seller()
    {
        return $this->belongsTo(User::class, 'seller_id');
    }

    public function figurinha()
    {
        return $this->belongsTo(Figurinha::class);
    }

    public function messages()
    {
        return $this->hasMany(NegociacaoMessage::class)->orderBy('created_at');
    }
}
