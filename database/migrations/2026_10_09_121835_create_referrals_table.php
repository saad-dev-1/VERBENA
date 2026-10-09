<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('referrals', function (Blueprint $table) {
            $table->id();
            $table->foreignId('referrer_client_id')->constrained('clients')->cascadeOnDelete();
            $table->foreignId('referred_client_id')->nullable()->constrained('clients')->nullOnDelete();
            $table->string('referred_email')->nullable();
            $table->string('code', 16);

            $table->decimal('commission_rate', 5, 2)->default(20.00);
            $table->unsignedInteger('commission_months')->default(3);

            $table->decimal('total_earned', 10, 2)->default(0);
            $table->decimal('total_paid', 10, 2)->default(0);

            $table->timestamp('first_payment_at')->nullable();
            $table->timestamp('expires_at')->nullable();

            $table->string('status', 16)->default('pending');

            $table->timestamps();

            $table->index(['referrer_client_id', 'status']);
            $table->index('referred_client_id');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('referrals');
    }
};