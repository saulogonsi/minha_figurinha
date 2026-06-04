<?php

namespace App\Http\Controllers\Buyer;

use App\Http\Controllers\Controller;
use App\Models\Faltante;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class FaltanteController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        return response()->json(['data' => Faltante::where('user_id', $request->user()->id)->get()]);
    }

    public function store(Request $request): JsonResponse
    {
        $request->validate([
            'name' => 'required|string|max:255',
            'number' => 'required|string|max:10',
            'selection' => 'required|string|max:100',
            'position' => 'nullable|string|max:50',
            'rarity' => 'required|in:comum,rara,brilhante',
            'status' => 'nullable|in:faltando,encontrada,pedida',
        ]);

        $faltante = Faltante::create([
            'user_id' => $request->user()->id,
            'name' => $request->name,
            'number' => $request->number,
            'selection' => $request->selection,
            'position' => $request->position,
            'rarity' => $request->rarity,
            'status' => $request->status ?? 'faltando',
        ]);

        return response()->json(['data' => $faltante], 201);
    }

    public function update(Request $request, Faltante $faltante): JsonResponse
    {
        if ($faltante->user_id !== $request->user()->id) {
            return response()->json(['message' => 'Acesso negado.'], 403);
        }

        $request->validate(['status' => 'required|in:faltando,encontrada,pedida']);

        $faltante->update(['status' => $request->status]);

        return response()->json(['data' => $faltante]);
    }

    public function destroy(Request $request, Faltante $faltante): JsonResponse
    {
        if ($faltante->user_id !== $request->user()->id) {
            return response()->json(['message' => 'Acesso negado.'], 403);
        }

        $faltante->delete();

        return response()->json(['message' => 'Removido com sucesso.']);
    }
}
