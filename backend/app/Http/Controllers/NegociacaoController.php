<?php

namespace App\Http\Controllers;

use App\Models\Figurinha;
use App\Models\Negociacao;
use App\Models\NegociacaoMessage;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class NegociacaoController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $user = $request->user();

        $negociacoes = Negociacao::with('messages')
            ->where('buyer_id', $user->id)
            ->orWhere('seller_id', $user->id)
            ->latest()
            ->get();

        return response()->json(['data' => $negociacoes]);
    }

    public function store(Request $request): JsonResponse
    {
        $request->validate(['figurinha_id' => 'required|exists:figurinhas,id']);

        $figurinha = Figurinha::findOrFail($request->figurinha_id);
        $user = $request->user();

        if ($figurinha->seller_id === $user->id) {
            return response()->json(['message' => 'Você não pode negociar suas próprias figurinhas.'], 422);
        }

        $existing = Negociacao::where('buyer_id', $user->id)
            ->where('figurinha_id', $figurinha->id)
            ->whereIn('status', ['em_andamento', 'proposta_enviada'])
            ->first();

        if ($existing) {
            return response()->json(['data' => $existing->load('messages')]);
        }

        $negociacao = Negociacao::create([
            'buyer_id' => $user->id,
            'seller_id' => $figurinha->seller_id,
            'figurinha_id' => $figurinha->id,
            'figurinha_name' => $figurinha->name,
            'figurinha_number' => $figurinha->number,
            'figurinha_selection' => $figurinha->selection,
            'figurinha_price' => $figurinha->price,
        ]);

        return response()->json(['data' => $negociacao->load('messages')], 201);
    }

    public function show(Negociacao $negociacao, Request $request): JsonResponse
    {
        $user = $request->user();

        if ($negociacao->buyer_id !== $user->id && $negociacao->seller_id !== $user->id) {
            return response()->json(['message' => 'Acesso negado.'], 403);
        }

        return response()->json(['data' => $negociacao->load('messages')]);
    }

    public function sendMessage(Negociacao $negociacao, Request $request): JsonResponse
    {
        $request->validate(['text' => 'required|string|max:500']);
        $user = $request->user();

        if (! in_array($negociacao->status, ['em_andamento', 'proposta_enviada', 'aceita'])) {
            return response()->json(['message' => 'Esta negociação não está ativa.'], 422);
        }

        $msg = NegociacaoMessage::create([
            'negociacao_id' => $negociacao->id,
            'sender_id' => $user->id,
            'sender_name' => $user->name,
            'text' => $request->text,
        ]);

        $negociacao->update(['last_message' => $request->text]);

        return response()->json(['data' => $msg], 201);
    }

    public function makeOffer(Negociacao $negociacao, Request $request): JsonResponse
    {
        $request->validate(['amount' => 'required|numeric|min:0.5']);
        $user = $request->user();

        if ($negociacao->buyer_id !== $user->id) {
            return response()->json(['message' => 'Apenas o comprador pode enviar propostas.'], 403);
        }

        $msg = NegociacaoMessage::create([
            'negociacao_id' => $negociacao->id,
            'sender_id' => $user->id,
            'sender_name' => $user->name,
            'text' => "Proposta de R$ {$request->amount}",
            'is_offer' => true,
            'offer_amount' => $request->amount,
        ]);

        $negociacao->update([
            'current_offer' => $request->amount,
            'status' => 'proposta_enviada',
            'last_message' => "Proposta de R$ {$request->amount}",
        ]);

        return response()->json(['data' => $msg], 201);
    }

    public function acceptOffer(Negociacao $negociacao, Request $request): JsonResponse
    {
        $user = $request->user();

        if ($negociacao->seller_id !== $user->id) {
            return response()->json(['message' => 'Apenas o vendedor pode aceitar propostas.'], 403);
        }

        if ($negociacao->status !== 'proposta_enviada') {
            return response()->json(['message' => 'Nenhuma proposta pendente.'], 422);
        }

        $negociacao->update(['status' => 'aceita']);

        NegociacaoMessage::create([
            'negociacao_id' => $negociacao->id,
            'sender_id' => $user->id,
            'sender_name' => $user->name,
            'text' => "✅ Proposta de R$ {$negociacao->current_offer} aceita!",
        ]);

        return response()->json(['data' => $negociacao->load('messages')]);
    }

    public function rejectOffer(Negociacao $negociacao, Request $request): JsonResponse
    {
        $user = $request->user();

        if ($negociacao->seller_id !== $user->id) {
            return response()->json(['message' => 'Apenas o vendedor pode recusar propostas.'], 403);
        }

        $negociacao->update(['status' => 'recusada']);

        $text = $request->reason
            ? "❌ Proposta recusada. Motivo: {$request->reason}"
            : '❌ Proposta recusada pelo vendedor.';

        NegociacaoMessage::create([
            'negociacao_id' => $negociacao->id,
            'sender_id' => $user->id,
            'sender_name' => $user->name,
            'text' => $text,
        ]);

        return response()->json(['data' => $negociacao->load('messages')]);
    }

    public function counterOffer(Negociacao $negociacao, Request $request): JsonResponse
    {
        $request->validate(['amount' => 'required|numeric|min:0.5']);
        $user = $request->user();

        if ($negociacao->seller_id !== $user->id) {
            return response()->json(['message' => 'Apenas o vendedor pode fazer contraproposta.'], 403);
        }

        $msg = NegociacaoMessage::create([
            'negociacao_id' => $negociacao->id,
            'sender_id' => $user->id,
            'sender_name' => $user->name,
            'text' => "Contraproposta: R$ {$request->amount}",
            'is_offer' => true,
            'offer_amount' => $request->amount,
        ]);

        $negociacao->update([
            'current_offer' => $request->amount,
            'status' => 'proposta_enviada',
        ]);

        return response()->json(['data' => $msg]);
    }
}
