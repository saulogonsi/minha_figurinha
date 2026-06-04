<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('faltantes', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->onDelete('cascade');
            $table->string('name');
            $table->string('number', 10);
            $table->string('selection');
            $table->string('position')->nullable();
            $table->enum('rarity', ['comum', 'rara', 'brilhante'])->default('comum');
            $table->enum('status', ['faltando', 'encontrada', 'pedida'])->default('faltando');
            $table->timestamps();
            $table->softDeletes();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('faltantes');
    }
};
