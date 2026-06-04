<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class NegociacaoMessage extends Model
{
    use HasFactory;

    protected $table = 'negociacao_messages';

    protected $fillable = [
        'negociacao_id',
        'sender_id',
        'sender_name',
        'text',
        'is_offer',
        'offer_amount',
    ];

    protected function casts(): array
    {
        return [
            'is_offer' => 'boolean',
            'offer_amount' => 'float',
        ];
    }

    public function negociacao()
    {
        return $this->belongsTo(Negociacao::class);
    }

    public function sender()
    {
        return $this->belongsTo(User::class, 'sender_id');
    }
}
