<?php

namespace App\Http\Controllers\Buyer;

use App\Http\Controllers\Controller;
use App\Models\Faltante;
use App\Models\Negociacao;
use App\Models\Pedido;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class BuyerStatsController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $user = $request->user();

        $missing = Faltante::where('user_id', $user->id)->where('status', 'faltando')->count();
        $ordered = Faltante::where('user_id', $user->id)->where('status', 'pedida')->count();
        $collected = Faltante::where('user_id', $user->id)->where('status', 'encontrada')->count();
        $total = Faltante::where('user_id', $user->id)->count();

        $activeOrders = Pedido::where('buyer_id', $user->id)
            ->whereNotIn('status', ['entregue', 'cancelado'])
            ->count();

        $activeNeg = Negociacao::where('buyer_id', $user->id)
            ->whereIn('status', ['em_andamento', 'proposta_enviada'])
            ->count();

        $albumTotal = 640; // Total de figurinhas do álbum
        $progress = $total > 0
            ? round((($albumTotal - $missing) / $albumTotal) * 100)
            : 0;

        return response()->json(['data' => [
            'missing_count' => $missing,
            'active_orders' => $activeOrders,
            'active_negotiations' => $activeNeg,
            'album_progress' => $progress,
            'collected' => $collected,
            'ordered' => $ordered,
        ]]);
    }
}
