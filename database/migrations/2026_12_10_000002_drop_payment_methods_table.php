<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Cards were never charged: payments are made off-site and confirmed by an
 * admin from the client's proof. The stored card details had no use.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::dropIfExists('payment_methods');
    }

    public function down(): void
    {
        Schema::create('payment_methods', function (Blueprint $table) {
            $table->id();
            $table->foreignId('client_id')->constrained()->cascadeOnDelete();
            $table->string('brand');
            $table->string('last_four', 4);
            $table->unsignedTinyInteger('exp_month');
            $table->unsignedSmallInteger('exp_year');
            $table->string('holder_name')->nullable();
            $table->boolean('is_default')->default(false);
            $table->timestamps();
        });
    }
};
