<?php

namespace Database\Seeders;

use App\Models\Configuracao;
use App\Models\Denuncia;
use App\Models\Faltante;
use App\Models\Favorito;
use App\Models\Figurinha;
use App\Models\Negociacao;
use App\Models\NegociacaoMessage;
use App\Models\Pedido;
use App\Models\Selecao;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // ── Usuários ──────────────────────────────────────────────
        $admin = User::updateOrCreate(
            ['email' => 'admin@teste.com'],
            [
                'name' => 'Administrador',
                'password' => Hash::make('123456'),
                'role' => 'admin',
                'status' => 'ativo',
                'rating' => 5.0,
                'is_verified' => true,
            ]
        );

        $comprador = User::updateOrCreate(
            ['email' => 'comprador@teste.com'],
            [
                'name' => 'João Comprador',
                'password' => Hash::make('123456'),
                'role' => 'comprador',
                'status' => 'ativo',
                'rating' => 4.8,
            ]
        );

        $vendedor = User::updateOrCreate(
            ['email' => 'vendedor@teste.com'],
            [
                'name' => 'Maria Vendedora',
                'password' => Hash::make('123456'),
                'role' => 'vendedor',
                'status' => 'ativo',
                'rating' => 4.9,
                'sales_count' => 47,
                'is_verified' => true,
            ]
        );

        // Usuário admin padrão da empresa
        User::updateOrCreate(
            ['email' => 'admin@admin.com'],
            [
                'name' => 'Admin Sistema',
                'password' => Hash::make('123456'),
                'role' => 'admin',
                'status' => 'ativo',
                'is_verified' => true,
            ]
        );

        // ── Seleções ──────────────────────────────────────────────
        $selecoes = [
            'Brasil', 'Argentina', 'França', 'Portugal', 'Alemanha',
            'Espanha', 'Croácia', 'Holanda', 'Uruguai', 'Inglaterra',
            'Itália', 'México', 'Japão', 'Coreia', 'Marrocos', 'Senegal',
        ];

        foreach ($selecoes as $s) {
            Selecao::updateOrCreate(['name' => $s]);
        }

        // ── Figurinhas ───────────────────────────────────────────
        $figurinhasData = [
            ['name' => 'Vini Jr', 'number' => '11', 'selection' => 'Brasil', 'position' => 'Atacante', 'rarity' => 'brilhante', 'price' => 45.00, 'quantity' => 3],
            ['name' => 'Rodrygo', 'number' => '19', 'selection' => 'Brasil', 'position' => 'Atacante', 'rarity' => 'rara', 'price' => 25.00, 'quantity' => 5],
            ['name' => 'Marquinhos', 'number' => '4', 'selection' => 'Brasil', 'position' => 'Zagueiro', 'rarity' => 'comum', 'price' => 8.00, 'quantity' => 10],
            ['name' => 'Alisson', 'number' => '1', 'selection' => 'Brasil', 'position' => 'Goleiro', 'rarity' => 'comum', 'price' => 7.00, 'quantity' => 8],
            ['name' => 'Lionel Messi', 'number' => '10', 'selection' => 'Argentina', 'position' => 'Atacante', 'rarity' => 'brilhante', 'price' => 89.90, 'quantity' => 2],
            ['name' => 'Julián Álvarez', 'number' => '9', 'selection' => 'Argentina', 'position' => 'Atacante', 'rarity' => 'rara', 'price' => 22.00, 'quantity' => 6],
            ['name' => 'Kylian Mbappé', 'number' => '10', 'selection' => 'França', 'position' => 'Atacante', 'rarity' => 'brilhante', 'price' => 75.00, 'quantity' => 1],
            ['name' => 'Antoine Griezmann', 'number' => '7', 'selection' => 'França', 'position' => 'Atacante', 'rarity' => 'rara', 'price' => 20.00, 'quantity' => 4],
            ['name' => 'Cristiano Ronaldo', 'number' => '7', 'selection' => 'Portugal', 'position' => 'Atacante', 'rarity' => 'brilhante', 'price' => 95.00, 'quantity' => 2],
            ['name' => 'Bernardo Silva', 'number' => '10', 'selection' => 'Portugal', 'position' => 'Meia', 'rarity' => 'rara', 'price' => 18.00, 'quantity' => 7],
            ['name' => 'Luka Modrić', 'number' => '10', 'selection' => 'Croácia', 'position' => 'Meia', 'rarity' => 'rara', 'price' => 28.00, 'quantity' => 4],
            ['name' => 'Ivan Perišić', 'number' => '4', 'selection' => 'Croácia', 'position' => 'Lateral', 'rarity' => 'comum', 'price' => 9.00, 'quantity' => 12],
            ['name' => 'Pedri', 'number' => '8', 'selection' => 'Espanha', 'position' => 'Meia', 'rarity' => 'rara', 'price' => 19.00, 'quantity' => 5],
            ['name' => 'Fermín López', 'number' => '17', 'selection' => 'Espanha', 'position' => 'Meia', 'rarity' => 'comum', 'price' => 6.00, 'quantity' => 15],
            ['name' => 'Virgil van Dijk', 'number' => '4', 'selection' => 'Holanda', 'position' => 'Zagueiro', 'rarity' => 'comum', 'price' => 7.50, 'quantity' => 8],
            ['name' => 'Jude Bellingham', 'number' => '10', 'selection' => 'Inglaterra', 'position' => 'Meia', 'rarity' => 'brilhante', 'price' => 65.00, 'quantity' => 3],
        ];

        foreach ($figurinhasData as $data) {
            Figurinha::updateOrCreate(
                ['seller_id' => $vendedor->id, 'number' => $data['number'], 'selection' => $data['selection']],
                array_merge($data, [
                    'seller_id' => $vendedor->id,
                    'condition' => 'nova',
                    'status' => 'ativo',
                    'description' => "Figurinha oficial do álbum Copa do Mundo 2026 — {$data['name']} — {$data['selection']}.",
                ])
            );
        }

        // ── Faltantes do comprador ────────────────────────────────
        $faltantesData = [
            ['name' => 'Vini Jr', 'number' => '11', 'selection' => 'Brasil', 'position' => 'Atacante', 'rarity' => 'brilhante', 'status' => 'faltando'],
            ['name' => 'Lionel Messi', 'number' => '10', 'selection' => 'Argentina', 'position' => 'Atacante', 'rarity' => 'brilhante', 'status' => 'faltando'],
            ['name' => 'Pedri', 'number' => '8', 'selection' => 'Espanha', 'position' => 'Meia', 'rarity' => 'rara', 'status' => 'pedida'],
        ];

        foreach ($faltantesData as $f) {
            Faltante::updateOrCreate(
                ['user_id' => $comprador->id, 'number' => $f['number'], 'selection' => $f['selection']],
                array_merge($f, ['user_id' => $comprador->id])
            );
        }

        // ── Pedido de exemplo ─────────────────────────────────────
        $figurinha = Figurinha::where('seller_id', $vendedor->id)->first();
        if ($figurinha) {
            Pedido::updateOrCreate(
                ['buyer_id' => $comprador->id, 'figurinha_id' => $figurinha->id],
                [
                    'seller_id' => $vendedor->id,
                    'figurinha_name' => $figurinha->name,
                    'figurinha_number' => $figurinha->number,
                    'figurinha_selection' => $figurinha->selection,
                    'price' => $figurinha->price,
                    'quantity' => 1,
                    'status' => 'enviado',
                    'tracking_code' => 'BR123456789BR',
                    'payment_method' => 'pix',
                ]
            );
        }

        // ── Negociação de exemplo ─────────────────────────────────
        $fig2 = Figurinha::where('seller_id', $vendedor->id)->where('rarity', 'brilhante')->first();
        if ($fig2) {
            $neg = Negociacao::updateOrCreate(
                ['buyer_id' => $comprador->id, 'figurinha_id' => $fig2->id],
                [
                    'seller_id' => $vendedor->id,
                    'figurinha_name' => $fig2->name,
                    'figurinha_number' => $fig2->number,
                    'figurinha_selection' => $fig2->selection,
                    'figurinha_price' => $fig2->price,
                    'current_offer' => $fig2->price * 0.8,
                    'status' => 'proposta_enviada',
                    'last_message' => 'Tenho interesse! Aceita R$ '.number_format($fig2->price * 0.8, 2, ',', '.') .'?',
                ]
            );

            NegociacaoMessage::updateOrCreate(
                ['negociacao_id' => $neg->id, 'sender_id' => $comprador->id, 'is_offer' => true],
                [
                    'sender_name' => $comprador->name,
                    'text' => 'Olá! Tenho interesse nessa figurinha.',
                    'is_offer' => false,
                ]
            );
        }

        // ── Denúncia de exemplo ───────────────────────────────────
        Denuncia::updateOrCreate(
            ['reporter_id' => $comprador->id, 'target_type' => 'usuario', 'target_id' => $vendedor->id],
            [
                'target_name' => $vendedor->name,
                'reason' => 'Produto diferente do anunciado.',
                'reporter_name' => $comprador->name,
                'status' => 'pendente',
            ]
        );

        // ── Configurações ─────────────────────────────────────────
        DB::table('configuracoes')->updateOrInsert(
            ['chave' => 'commission_rate'],
            ['valor' => '10', 'created_at' => now(), 'updated_at' => now()]
        );

        $this->command->info('✅ Seed concluído! Usuários criados:');
        $this->command->info('   admin@teste.com / 123456  (admin)');
        $this->command->info('   comprador@teste.com / 123456  (comprador)');
        $this->command->info('   vendedor@teste.com / 123456  (vendedor)');
        $this->command->info('   admin@admin.com / 123456  (admin empresa)');
    }
}
