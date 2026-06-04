<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Selecao extends Model
{
    use HasFactory, SoftDeletes;

    protected $table = 'selecoes';

    protected $fillable = ['name', 'flag'];
}
