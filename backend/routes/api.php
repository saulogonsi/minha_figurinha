<?php

use App\Http\Controllers\Auth\AuthController;
use App\Http\Controllers\Buyer\FaltanteController;
use App\Http\Controllers\Buyer\FavoritoController;
use App\Http\Controllers\Buyer\BuyerPedidoController;
use App\Http\Controllers\Buyer\BuyerStatsController;
use App\Http\Controllers\Seller\SellerFigurinhaController;
use App\Http\Controllers\Seller\SellerPedidoController;
use App\Http\Controllers\Seller\SellerStatsController;
use App\Http\Controllers\Admin\AdminUserController;
use App\Http\Controllers\Admin\AdminAnuncioController;
use App\Http\Controllers\Admin\AdminPedidoController;
use App\Http\Controllers\Admin\AdminDenunciaController;
use App\Http\Controllers\Admin\AdminComissaoController;
use App\Http\Controllers\Admin\AdminCategoriaController;
use App\Http\Controllers\Admin\AdminStatsController;
use App\Http\Controllers\FigurinhaController;
use App\Http\Controllers\NegociacaoController;
use Illuminate\Support\Facades\Route;

// ── Autenticação ──────────────────────────────────────────────
Route::prefix('auth')->group(function () {
    Route::post('register', [AuthController::class, 'register']);
    Route::post('login', [AuthController::class, 'login']);
    Route::post('forgot-password', [AuthController::class, 'forgotPassword']);
    Route::post('reset-password', [AuthController::class, 'resetPassword']);

    Route::middleware('auth:sanctum')->group(function () {
        Route::get('me', [AuthController::class, 'me']);
        Route::post('logout', [AuthController::class, 'logout']);
    });
});

// ── Público ───────────────────────────────────────────────────
Route::prefix('figurinhas')->group(function () {
    Route::get('/', [FigurinhaController::class, 'index']);
    Route::get('featured', [FigurinhaController::class, 'featured']);
    Route::get('seller/{sellerId}', [FigurinhaController::class, 'bySeller']);
    Route::get('{figurinha}', [FigurinhaController::class, 'show']);
    Route::get('{figurinha}/similar', [FigurinhaController::class, 'similar']);
});

// ── Autenticado ───────────────────────────────────────────────
Route::middleware('auth:sanctum')->group(function () {

    // Negociações (comprador e vendedor)
    Route::prefix('negociacoes')->group(function () {
        Route::get('/', [NegociacaoController::class, 'index']);
        Route::post('/', [NegociacaoController::class, 'store']);
        Route::get('{negociacao}', [NegociacaoController::class, 'show']);
        Route::post('{negociacao}/messages', [NegociacaoController::class, 'sendMessage']);
        Route::post('{negociacao}/offer', [NegociacaoController::class, 'makeOffer']);
        Route::patch('{negociacao}/accept', [NegociacaoController::class, 'acceptOffer']);
        Route::patch('{negociacao}/reject', [NegociacaoController::class, 'rejectOffer']);
        Route::patch('{negociacao}/counter', [NegociacaoController::class, 'counterOffer']);
    });

    // Área do Comprador
    Route::prefix('buyer')->middleware('role:comprador,ambos')->group(function () {
        Route::get('stats', [BuyerStatsController::class, 'index']);

        Route::apiResource('faltantes', FaltanteController::class);
        Route::patch('faltantes/{faltante}', [FaltanteController::class, 'update']);

        Route::get('favoritos', [FavoritoController::class, 'index']);
        Route::post('favoritos/toggle', [FavoritoController::class, 'toggle']);
        Route::delete('favoritos/{favorito}', [FavoritoController::class, 'destroy']);

        Route::get('pedidos', [BuyerPedidoController::class, 'index']);
        Route::post('pedidos', [BuyerPedidoController::class, 'store']);
        Route::patch('pedidos/{pedido}/confirm', [BuyerPedidoController::class, 'confirm']);
        Route::patch('pedidos/{pedido}/dispute', [BuyerPedidoController::class, 'dispute']);
        Route::post('pedidos/{pedido}/rate', [BuyerPedidoController::class, 'rate']);
    });

    // Área do Vendedor
    Route::prefix('seller')->middleware('role:vendedor,ambos')->group(function () {
        Route::get('stats', [SellerStatsController::class, 'index']);
        Route::get('faturamento', [SellerStatsController::class, 'faturamento']);
        Route::post('saque', [SellerStatsController::class, 'requestWithdraw']);

        Route::get('figurinhas', [SellerFigurinhaController::class, 'index']);
        Route::post('figurinhas', [SellerFigurinhaController::class, 'store']);
        Route::put('figurinhas/{figurinha}', [SellerFigurinhaController::class, 'update']);
        Route::patch('figurinhas/{figurinha}/toggle', [SellerFigurinhaController::class, 'toggle']);
        Route::delete('figurinhas/{figurinha}', [SellerFigurinhaController::class, 'destroy']);

        Route::get('pedidos', [SellerPedidoController::class, 'index']);
        Route::patch('pedidos/{pedido}/ship', [SellerPedidoController::class, 'ship']);
        Route::patch('pedidos/{pedido}/cancel', [SellerPedidoController::class, 'cancel']);
    });

    // Área Admin
    Route::prefix('admin')->middleware('role:admin')->group(function () {
        Route::get('stats', [AdminStatsController::class, 'index']);

        Route::get('users', [AdminUserController::class, 'index']);
        Route::get('users/{user}', [AdminUserController::class, 'show']);
        Route::put('users/{user}', [AdminUserController::class, 'update']);
        Route::patch('users/{user}/suspend', [AdminUserController::class, 'suspend']);
        Route::patch('users/{user}/ban', [AdminUserController::class, 'ban']);
        Route::patch('users/{user}/reactivate', [AdminUserController::class, 'reactivate']);

        Route::get('anuncios', [AdminAnuncioController::class, 'index']);
        Route::patch('anuncios/{figurinha}/approve', [AdminAnuncioController::class, 'approve']);
        Route::patch('anuncios/{figurinha}/pause', [AdminAnuncioController::class, 'pause']);
        Route::delete('anuncios/{figurinha}', [AdminAnuncioController::class, 'destroy']);

        Route::get('pedidos', [AdminPedidoController::class, 'index']);
        Route::patch('pedidos/{pedido}/status', [AdminPedidoController::class, 'updateStatus']);

        Route::get('denuncias', [AdminDenunciaController::class, 'index']);
        Route::patch('denuncias/{denuncia}/analyze', [AdminDenunciaController::class, 'analyze']);
        Route::patch('denuncias/{denuncia}/archive', [AdminDenunciaController::class, 'archive']);

        Route::get('comissao', [AdminComissaoController::class, 'show']);
        Route::put('comissao', [AdminComissaoController::class, 'update']);

        Route::get('selecoes', [AdminCategoriaController::class, 'selecoes']);
        Route::post('selecoes', [AdminCategoriaController::class, 'storeSelecao']);
        Route::delete('selecoes/{id}', [AdminCategoriaController::class, 'destroySelecao']);
        Route::get('raridades', [AdminCategoriaController::class, 'raridades']);
        Route::get('posicoes', [AdminCategoriaController::class, 'posicoes']);
    });
});
