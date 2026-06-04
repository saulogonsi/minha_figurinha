<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AdminUserController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $users = User::query()
            ->when($request->search, fn ($q, $s) =>
                $q->where('name', 'like', "%{$s}%")->orWhere('email', 'like', "%{$s}%")
            )
            ->latest()
            ->get();

        return response()->json(['data' => $users]);
    }

    public function show(User $user): JsonResponse
    {
        return response()->json(['data' => $user]);
    }

    public function update(Request $request, User $user): JsonResponse
    {
        $request->validate([
            'name' => 'sometimes|string|max:255',
            'email' => 'sometimes|email|unique:users,email,'.$user->id,
            'role' => 'sometimes|in:comprador,vendedor,ambos,admin',
        ]);

        $user->update($request->only('name', 'email', 'role'));

        return response()->json(['data' => $user]);
    }

    public function suspend(Request $request, User $user): JsonResponse
    {
        $request->validate(['reason' => 'required|string|max:500']);

        $user->update(['status' => 'suspenso']);

        return response()->json(['data' => $user]);
    }

    public function ban(Request $request, User $user): JsonResponse
    {
        $request->validate(['reason' => 'required|string|max:500']);

        $user->update(['status' => 'banido']);
        $user->tokens()->delete();

        return response()->json(['data' => $user]);
    }

    public function reactivate(User $user): JsonResponse
    {
        $user->update(['status' => 'ativo']);

        return response()->json(['data' => $user]);
    }
}
