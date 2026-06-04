<?php

namespace App\Http\Controllers\Seller;

use App\Http\Controllers\Controller;
use App\Models\Pedido;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class SellerStatsController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $user = $request->user();

        $activeListings = $user->figurinhas()->where('status', 'ativo')->count();
        $pendingOrders = Pedido::where('seller_id', $user->id)->whereIn('status', ['aguardando_pagamento', 'pago'])->count();
        $monthlyRevenue = Pedido::where('seller_id', $user->id)
            ->where('status', 'entregue')
            ->whereMonth('created_at', now()->month)
            ->sum('price');

        return response()->json(['data' => [
            'active_listings' => $activeListings,
            'pending_orders' => $pendingOrders,
            'monthly_revenue' => (float) $monthlyRevenue,
            'avg_rating' => (float) $user->rating,
            'available_balance' => (float) ($monthlyRevenue * 0.9), // 90% após comissão
        ]]);
    }

    public function faturamento(Request $request): JsonResponse
    {
        $user = $request->user();

        $totalGross = Pedido::where('seller_id', $user->id)->where('status', 'entregue')->sum('price');
        $commission = DB::table('configuracoes')->where('chave', 'commission_rate')->value('valor') ?? 10;
        $totalCommission = $totalGross * ($commission / 100);

        return response()->json(['data' => [
            'total_gross' => (float) $totalGross,
            'total_commission' => (float) $totalCommission,
            'total_net' => (float) ($totalGross - $totalCommission),
            'total_sales' => Pedido::where('seller_id', $user->id)->where('status', 'entregue')->count(),
            'monthly_data' => [],
        ]]);
    }

    public function requestWithdraw(Request $request): JsonResponse
    {
        $request->validate([
            'pix_key' => 'required|string|max:100',
            'amount' => 'required|numeric|min:1',
        ]);

        // Em produção, criaria um registro de solicitação de saque
        return response()->json(['message' => 'Saque solicitado! O valor será transferido em até 2 dias úteis.']);
    }
}
