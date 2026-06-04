<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('negociacoes', function (Blueprint $table) {
            $table->id();
            $table->foreignId('buyer_id')->constrained('users')->onDelete('cascade');
            $table->foreignId('seller_id')->constrained('users')->onDelete('cascade');
            $table->foreignId('figurinha_id')->constrained('figurinhas')->onDelete('cascade');
            $table->string('figurinha_name');
            $table->string('figurinha_number', 10);
            $table->string('figurinha_selection');
            $table->decimal('figurinha_price', 10, 2);
            $table->decimal('current_offer', 10, 2)->nullable();
            $table->enum('status', ['em_andamento', 'proposta_enviada', 'aceita', 'recusada', 'concluida', 'cancelada'])->default('em_andamento');
            $table->string('last_message')->nullable();
            $table->timestamps();
            $table->softDeletes();
        });

        Schema::create('negociacao_messages', function (Blueprint $table) {
            $table->id();
            $table->foreignId('negociacao_id')->constrained('negociacoes')->onDelete('cascade');
            $table->foreignId('sender_id')->constrained('users')->onDelete('cascade');
            $table->string('sender_name');
            $table->text('text');
            $table->boolean('is_offer')->default(false);
            $table->decimal('offer_amount', 10, 2)->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('negociacao_messages');
        Schema::dropIfExists('negociacoes');
    }
};
