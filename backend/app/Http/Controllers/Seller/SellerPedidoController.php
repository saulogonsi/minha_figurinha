<?php

namespace App\Http\Controllers\Seller;

use App\Http\Controllers\Controller;
use App\Models\Pedido;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class SellerPedidoController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $pedidos = Pedido::where('seller_id', $request->user()->id)
            ->latest()
            ->get();

        return response()->json(['data' => $pedidos]);
    }

    public function ship(Request $request, Pedido $pedido): JsonResponse
    {
        if ($pedido->seller_id !== $request->user()->id) {
            return response()->json(['message' => 'Acesso negado.'], 403);
        }

        if ($pedido->status !== 'pago') {
            return response()->json(['message' => 'Pedido não está em status de envio.'], 422);
        }

        $request->validate(['tracking_code' => 'required|string|max:100']);

        $pedido->update([
            'status' => 'enviado',
            'tracking_code' => $request->tracking_code,
        ]);

        return response()->json(['data' => $pedido]);
    }

    public function cancel(Request $request, Pedido $pedido): JsonResponse
    {
        if ($pedido->seller_id !== $request->user()->id) {
            return response()->json(['message' => 'Acesso negado.'], 403);
        }

        if (in_array($pedido->status, ['entregue', 'cancelado'])) {
            return response()->json(['message' => 'Este pedido não pode ser cancelado.'], 422);
        }

        $request->validate(['reason' => 'required|string|max:500']);

        $pedido->update([
            'status' => 'cancelado',
            'cancel_reason' => $request->reason,
        ]);

        // Devolve o estoque
        $pedido->figurinha?->increment('quantity', $pedido->quantity);

        return response()->json(['data' => $pedido]);
    }
}
