<?php

namespace App\Http\Controllers;

use App\Models\Figurinha;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class FigurinhaController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = Figurinha::with('seller:id,name,rating,sales_count,is_verified')
            ->where('status', 'ativo')
            ->where('quantity', '>', 0);

        if ($search = $request->search) {
            $query->search($search);
        }

        if ($selection = $request->selection) {
            $query->where('selection', 'like', "%{$selection}%");
        }

        if ($position = $request->position) {
            $query->where('position', $position);
        }

        if ($rarity = $request->rarity) {
            $query->where('rarity', $rarity);
        }

        if ($condition = $request->condition) {
            $query->where('condition', $condition);
        }

        if ($request->filled('min_price')) {
            $query->where('price', '>=', $request->min_price);
        }

        if ($request->filled('max_price')) {
            $query->where('price', '<=', $request->max_price);
        }

        $sort = $request->get('sort', 'recent');
        match ($sort) {
            'price_asc' => $query->orderBy('price'),
            'price_desc' => $query->orderByDesc('price'),
            'rating' => $query->orderByDesc(
                DB::table('users')->select('rating')
                    ->whereColumn('users.id', 'figurinhas.seller_id')
                    ->limit(1)
            ),
            default => $query->latest(),
        };

        $result = $query->paginate($request->get('per_page', 12));

        return response()->json([
            'data' => $result->items(),
            'current_page' => $result->currentPage(),
            'last_page' => $result->lastPage(),
            'per_page' => $result->perPage(),
            'total' => $result->total(),
        ]);
    }

    public function show(Figurinha $figurinha): JsonResponse
    {
        $figurinha->increment('views_count');
        $figurinha->load('seller:id,name,rating,sales_count,is_verified');

        return response()->json(['data' => $this->formatFigurinha($figurinha)]);
    }

    public function featured(): JsonResponse
    {
        $figurinhas = Figurinha::with('seller:id,name,rating,sales_count,is_verified')
            ->where('status', 'ativo')
            ->where('quantity', '>', 0)
            ->orderByDesc('views_count')
            ->limit(8)
            ->get();

        return response()->json(['data' => $figurinhas->map(fn ($f) => $this->formatFigurinha($f))]);
    }

    public function bySeller(int $sellerId): JsonResponse
    {
        $figurinhas = Figurinha::with('seller:id,name,rating,sales_count,is_verified')
            ->where('seller_id', $sellerId)
            ->where('status', 'ativo')
            ->where('quantity', '>', 0)
            ->latest()
            ->limit(12)
            ->get();

        return response()->json(['data' => $figurinhas->map(fn ($f) => $this->formatFigurinha($f))]);
    }

    public function similar(Figurinha $figurinha): JsonResponse
    {
        $similar = Figurinha::with('seller:id,name,rating,sales_count,is_verified')
            ->where('id', '!=', $figurinha->id)
            ->where('status', 'ativo')
            ->where('quantity', '>', 0)
            ->where(function ($q) use ($figurinha) {
                $q->where('selection', $figurinha->selection)
                  ->orWhere('position', $figurinha->position);
            })
            ->limit(6)
            ->get();

        return response()->json(['data' => $similar->map(fn ($f) => $this->formatFigurinha($f))]);
    }

    private function formatFigurinha(Figurinha $f): array
    {
        return [
            'id' => $f->id,
            'name' => $f->name,
            'number' => $f->number,
            'selection' => $f->selection,
            'position' => $f->position,
            'rarity' => $f->rarity,
            'condition' => $f->condition,
            'price' => $f->price,
            'quantity' => $f->quantity,
            'image_url' => $f->image_url,
            'description' => $f->description,
            'status' => $f->status,
            'seller_id' => $f->seller_id,
            'seller_name' => $f->seller?->name ?? '',
            'seller_rating' => $f->seller?->rating ?? 5.0,
            'seller_verified' => $f->seller?->is_verified ?? false,
            'seller_sales_count' => $f->seller?->sales_count ?? 0,
            'created_at' => $f->created_at,
        ];
    }
}
