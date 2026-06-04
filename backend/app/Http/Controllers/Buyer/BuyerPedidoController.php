<?php

namespace App\Http\Controllers\Buyer;

use App\Http\Controllers\Controller;
use App\Models\Avaliacao;
use App\Models\Figurinha;
use App\Models\Pedido;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class BuyerPedidoController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $pedidos = Pedido::where('buyer_id', $request->user()->id)
            ->latest()
            ->get();

        return response()->json(['data' => $pedidos]);
    }

    public function store(Request $request): JsonResponse
    {
        $request->validate([
            'figurinha_id' => 'required|exists:figurinhas,id',
            'quantity' => 'sometimes|integer|min:1',
            'payment_method' => 'required|in:pix,credit_card',
        ]);

        $figurinha = Figurinha::findOrFail($request->figurinha_id);

        if ($figurinha->quantity < ($request->quantity ?? 1)) {
            return response()->json(['message' => 'Estoque insuficiente.'], 422);
        }

        $pedido = Pedido::create([
            'buyer_id' => $request->user()->id,
            'seller_id' => $figurinha->seller_id,
            'figurinha_id' => $figurinha->id,
            'figurinha_name' => $figurinha->name,
            'figurinha_number' => $figurinha->number,
            'figurinha_selection' => $figurinha->selection,
            'price' => $figurinha->price,
            'quantity' => $request->quantity ?? 1,
            'status' => 'pago', // Simula pagamento aprovado
            'payment_method' => $request->payment_method,
        ]);

        $figurinha->decrement('quantity', $pedido->quantity);
        if ($figurinha->quantity === 0) {
            $figurinha->update(['status' => 'esgotado']);
        }

        $figurinha->seller?->increment('sales_count');

        return response()->json(['data' => $pedido], 201);
    }

    public function confirm(Request $request, Pedido $pedido): JsonResponse
    {
        if ($pedido->buyer_id !== $request->user()->id) {
            return response()->json(['message' => 'Acesso negado.'], 403);
        }

        if ($pedido->status !== 'enviado') {
            return response()->json(['message' => 'Pedido não está em trânsito.'], 422);
        }

        $pedido->update(['status' => 'entregue']);

        return response()->json(['data' => $pedido]);
    }

    public function dispute(Request $request, Pedido $pedido): JsonResponse
    {
        if ($pedido->buyer_id !== $request->user()->id) {
            return response()->json(['message' => 'Acesso negado.'], 403);
        }

        $request->validate(['reason' => 'required|string|max:500']);

        $pedido->update(['status' => 'disputa', 'cancel_reason' => $request->reason]);

        return response()->json(['data' => $pedido]);
    }

    public function rate(Request $request, Pedido $pedido): JsonResponse
    {
        if ($pedido->buyer_id !== $request->user()->id) {
            return response()->json(['message' => 'Acesso negado.'], 403);
        }

        $request->validate([
            'rating' => 'required|integer|min:1|max:5',
            'comment' => 'nullable|string|max:500',
        ]);

        Avaliacao::updateOrCreate(
            ['pedido_id' => $pedido->id, 'buyer_id' => $request->user()->id],
            [
                'seller_id' => $pedido->seller_id,
                'rating' => $request->rating,
                'comment' => $request->comment,
            ]
        );

        // Atualiza rating médio do vendedor
        $avg = Avaliacao::where('seller_id', $pedido->seller_id)->avg('rating');
        $pedido->seller?->update(['rating' => round($avg, 2)]);

        return response()->json(['message' => 'Avaliação enviada com sucesso!']);
    }
}
