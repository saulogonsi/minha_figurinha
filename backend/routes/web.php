<?php

use Illuminate\Support\Facades\Route;

Route::get('/up', fn () => response()->json(['status' => 'ok']));
Route::get('/{any}', fn () => response()->json(['message' => 'API only.'], 404))->where('any', '.*');
