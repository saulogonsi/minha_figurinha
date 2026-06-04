<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Selecao;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AdminCategoriaController extends Controller
{
    public function selecoes(): JsonResponse
    {
        return response()->json(['data' => Selecao::all()]);
    }

    public function storeSelecao(Request $request): JsonResponse
    {
        $request->validate(['name' => 'required|string|max:100|unique:selecoes,name']);
        $selecao = Selecao::create(['name' => $request->name]);
        return response()->json(['data' => $selecao], 201);
    }

    public function destroySelecao(int $id): JsonResponse
    {
        Selecao::findOrFail($id)->delete();
        return response()->json(['message' => 'Seleção removida.']);
    }

    public function raridades(): JsonResponse
    {
        return response()->json(['data' => [
            ['id' => 1, 'name' => 'Comum', 'slug' => 'comum'],
            ['id' => 2, 'name' => 'Rara', 'slug' => 'rara'],
            ['id' => 3, 'name' => 'Brilhante', 'slug' => 'brilhante'],
        ]]);
    }

    public function posicoes(): JsonResponse
    {
        return response()->json(['data' => [
            ['id' => 1, 'name' => 'Goleiro', 'slug' => 'goleiro'],
            ['id' => 2, 'name' => 'Zagueiro', 'slug' => 'zagueiro'],
            ['id' => 3, 'name' => 'Lateral', 'slug' => 'lateral'],
            ['id' => 4, 'name' => 'Volante', 'slug' => 'volante'],
            ['id' => 5, 'name' => 'Meia', 'slug' => 'meia'],
            ['id' => 6, 'name' => 'Atacante', 'slug' => 'atacante'],
        ]]);
    }
}
