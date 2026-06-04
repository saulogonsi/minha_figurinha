<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Denuncia;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AdminDenunciaController extends Controller
{
    public function index(): JsonResponse
    {
        return response()->json(['data' => Denuncia::latest()->get()]);
    }

    public function analyze(Request $request, Denuncia $denuncia): JsonResponse
    {
        $request->validate(['notes' => 'required|string|max:500']);
        $denuncia->update(['status' => 'em_analise', 'notes' => $request->notes]);
        return response()->json(['data' => $denuncia]);
    }

    public function archive(Denuncia $denuncia): JsonResponse
    {
        $denuncia->update(['status' => 'arquivada']);
        return response()->json(['data' => $denuncia]);
    }
}
