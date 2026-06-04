<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Pedido;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AdminPedidoController extends Controller
{
    public function index(): JsonResponse
    {
        $pedidos = Pedido::with(['buyer:id,name', 'seller:id,name'])->latest()->get();
        return response()->json(['data' => $pedidos]);
    }

    public function updateStatus(Request $request, Pedido $pedido): JsonResponse
    {
        $request->validate(['status' => 'required|in:aguardando_pagamento,pago,enviado,entregue,cancelado,disputa']);
        $pedido->update(['status' => $request->status]);
        return response()->json(['data' => $pedido]);
    }
}
