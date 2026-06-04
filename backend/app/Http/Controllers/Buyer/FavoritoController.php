<?php

namespace App\Http\Controllers\Buyer;

use App\Http\Controllers\Controller;
use App\Models\Favorito;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class FavoritoController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $favoritos = Favorito::with('figurinha')
            ->where('user_id', $request->user()->id)
            ->latest()
            ->get();

        return response()->json(['data' => $favoritos]);
    }

    public function toggle(Request $request): JsonResponse
    {
        $request->validate(['figurinha_id' => 'required|exists:figurinhas,id']);

        $existing = Favorito::where('user_id', $request->user()->id)
            ->where('figurinha_id', $request->figurinha_id)
            ->first();

        if ($existing) {
            $existing->delete();
            return response()->json(['data' => ['favorited' => false]]);
        }

        Favorito::create([
            'user_id' => $request->user()->id,
            'figurinha_id' => $request->figurinha_id,
        ]);

        return response()->json(['data' => ['favorited' => true]]);
    }

    public function destroy(Request $request, Favorito $favorito): JsonResponse
    {
        if ($favorito->user_id !== $request->user()->id) {
            return response()->json(['message' => 'Acesso negado.'], 403);
        }

        $favorito->delete();

        return response()->json(['message' => 'Removido dos favoritos.']);
    }
}
