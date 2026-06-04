<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Figurinha;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AdminAnuncioController extends Controller
{
    public function index(): JsonResponse
    {
        $figurinhas = Figurinha::with('seller:id,name')->latest()->get();
        return response()->json(['data' => $figurinhas]);
    }

    public function approve(Figurinha $figurinha): JsonResponse
    {
        $figurinha->update(['status' => 'ativo']);
        return response()->json(['data' => $figurinha]);
    }

    public function pause(Figurinha $figurinha): JsonResponse
    {
        $figurinha->update(['status' => 'pausado']);
        return response()->json(['data' => $figurinha]);
    }

    public function destroy(Request $request, Figurinha $figurinha): JsonResponse
    {
        $request->validate(['reason' => 'required|string|max:500']);
        $figurinha->delete();
        return response()->json(['message' => 'Anúncio removido.']);
    }
}
