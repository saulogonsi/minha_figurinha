<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('denuncias', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('target_id');
            $table->enum('target_type', ['anuncio', 'usuario']);
            $table->string('target_name');
            $table->text('reason');
            $table->foreignId('reporter_id')->constrained('users')->onDelete('cascade');
            $table->string('reporter_name');
            $table->text('notes')->nullable();
            $table->enum('status', ['pendente', 'em_analise', 'arquivada', 'resolvida'])->default('pendente');
            $table->timestamps();
            $table->softDeletes();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('denuncias');
    }
};
