<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('pedidos', function (Blueprint $table) {
            $table->id();
            $table->foreignId('buyer_id')->constrained('users')->onDelete('cascade');
            $table->foreignId('seller_id')->constrained('users')->onDelete('cascade');
            $table->foreignId('figurinha_id')->constrained('figurinhas')->onDelete('cascade');
            $table->string('figurinha_name');
            $table->string('figurinha_number', 10);
            $table->string('figurinha_selection');
            $table->decimal('price', 10, 2);
            $table->unsignedInteger('quantity')->default(1);
            $table->enum('status', ['aguardando_pagamento', 'pago', 'enviado', 'entregue', 'cancelado', 'disputa'])->default('aguardando_pagamento');
            $table->string('tracking_code')->nullable();
            $table->text('cancel_reason')->nullable();
            $table->string('payment_method')->nullable();
            $table->timestamps();
            $table->softDeletes();

            $table->index(['buyer_id', 'status']);
            $table->index(['seller_id', 'status']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('pedidos');
    }
};
