<?php

namespace App\Http\Controllers\Seller;

use App\Http\Controllers\Controller;
use App\Models\Figurinha;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class SellerFigurinhaController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $figurinhas = Figurinha::where('seller_id', $request->user()->id)
            ->latest()
            ->get();

        return response()->json(['data' => $figurinhas]);
    }

    public function store(Request $request): JsonResponse
    {
        $request->validate([
            'name' => 'required|string|max:255',
            'number' => 'required|string|max:10',
            'selection' => 'required|string|max:100',
            'position' => 'nullable|string|max:50',
            'rarity' => 'required|in:comum,rara,brilhante',
            'condition' => 'required|in:nova,usada',
            'price' => 'required|numeric|min:0.5',
            'quantity' => 'required|integer|min:1',
            'description' => 'nullable|string|max:500',
            'image' => 'nullable|image|max:2048',
        ]);

        $imageUrl = null;
        if ($request->hasFile('image')) {
            $path = $request->file('image')->store('figurinhas', 'public');
            $imageUrl = Storage::url($path);
        }

        $figurinha = Figurinha::create([
            'seller_id' => $request->user()->id,
            'name' => $request->name,
            'number' => $request->number,
            'selection' => $request->selection,
            'position' => $request->position,
            'rarity' => $request->rarity,
            'condition' => $request->condition,
            'price' => $request->price,
            'quantity' => $request->quantity,
            'description' => $request->description,
            'image_url' => $imageUrl,
            'status' => 'ativo',
        ]);

        return response()->json(['data' => $figurinha], 201);
    }

    public function update(Request $request, Figurinha $figurinha): JsonResponse
    {
        if ($figurinha->seller_id !== $request->user()->id) {
            return response()->json(['message' => 'Acesso negado.'], 403);
        }

        $request->validate([
            'name' => 'sometimes|string|max:255',
            'number' => 'sometimes|string|max:10',
            'selection' => 'sometimes|string|max:100',
            'position' => 'nullable|string|max:50',
            'rarity' => 'sometimes|in:comum,rara,brilhante',
            'condition' => 'sometimes|in:nova,usada',
            'price' => 'sometimes|numeric|min:0.5',
            'quantity' => 'sometimes|integer|min:0',
            'description' => 'nullable|string|max:500',
            'image' => 'nullable|image|max:2048',
        ]);

        if ($request->hasFile('image')) {
            $path = $request->file('image')->store('figurinhas', 'public');
            $figurinha->image_url = Storage::url($path);
        }

        $figurinha->fill($request->except('image', '_method'))->save();

        return response()->json(['data' => $figurinha]);
    }

    public function toggle(Request $request, Figurinha $figurinha): JsonResponse
    {
        if ($figurinha->seller_id !== $request->user()->id) {
            return response()->json(['message' => 'Acesso negado.'], 403);
        }

        $figurinha->status = $figurinha->status === 'ativo' ? 'pausado' : 'ativo';
        $figurinha->save();

        return response()->json(['data' => $figurinha]);
    }

    public function destroy(Request $request, Figurinha $figurinha): JsonResponse
    {
        if ($figurinha->seller_id !== $request->user()->id) {
            return response()->json(['message' => 'Acesso negado.'], 403);
        }

        $figurinha->delete();

        return response()->json(['message' => 'Anúncio removido com sucesso.']);
    }
}
