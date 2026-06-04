<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('figurinhas', function (Blueprint $table) {
            $table->id();
            $table->foreignId('seller_id')->constrained('users')->onDelete('cascade');
            $table->string('name');
            $table->string('number', 10);
            $table->string('selection');
            $table->string('position')->nullable();
            $table->enum('rarity', ['comum', 'rara', 'brilhante'])->default('comum');
            $table->enum('condition', ['nova', 'usada'])->default('nova');
            $table->decimal('price', 10, 2);
            $table->unsignedInteger('quantity')->default(1);
            $table->string('image_url')->nullable();
            $table->text('description')->nullable();
            $table->enum('status', ['ativo', 'pausado', 'esgotado', 'pendente'])->default('ativo');
            $table->unsignedInteger('views_count')->default(0);
            $table->timestamps();
            $table->softDeletes();

            $table->index(['status', 'quantity']);
            $table->index(['selection', 'status']);
            $table->index(['rarity', 'status']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('figurinhas');
    }
};
