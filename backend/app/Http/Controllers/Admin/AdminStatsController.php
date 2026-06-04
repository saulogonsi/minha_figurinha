<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Denuncia;
use App\Models\Figurinha;
use App\Models\Pedido;
use App\Models\User;
use Illuminate\Http\JsonResponse;

class AdminStatsController extends Controller
{
    public function index(): JsonResponse
    {
        return response()->json(['data' => [
            'total_users' => User::count(),
            'active_listings' => Figurinha::where('status', 'ativo')->count(),
            'orders_today' => Pedido::whereDate('created_at', today())->count(),
            'total_revenue' => (float) Pedido::where('status', 'entregue')->sum('price'),
            'pending_reports' => Denuncia::where('status', 'pendente')->count(),
        ]]);
    }
}
