<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class AdminComissaoController extends Controller
{
    public function show(): JsonResponse
    {
        $rate = DB::table('configuracoes')->where('chave', 'commission_rate')->value('valor') ?? 10;
        return response()->json(['data' => ['rate' => (float) $rate]]);
    }

    public function update(Request $request): JsonResponse
    {
        $request->validate(['rate' => 'required|numeric|min:1|max:40']);

        DB::table('configuracoes')->updateOrInsert(
            ['chave' => 'commission_rate'],
            ['valor' => $request->rate, 'updated_at' => now()]
        );

        return response()->json(['data' => ['rate' => $request->rate]]);
    }
}
