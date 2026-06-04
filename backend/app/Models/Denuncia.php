<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Denuncia extends Model
{
    use HasFactory, SoftDeletes;

    protected $table = 'denuncias';

    protected $fillable = [
        'target_id',
        'target_type',
        'target_name',
        'reason',
        'reporter_id',
        'reporter_name',
        'notes',
        'status',
    ];

    public function reporter()
    {
        return $this->belongsTo(User::class, 'reporter_id');
    }
}
