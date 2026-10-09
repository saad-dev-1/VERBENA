<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('testimonials', function (Blueprint $table) {
            $table->id();
            $table->foreignId('client_id')->constrained()->cascadeOnDelete();
            $table->foreignId('user_id')->nullable()->constrained()->nullOnDelete();

            $table->text('content');
            $table->unsignedTinyInteger('rating')->nullable();

            $table->string('author_name');
            $table->string('author_role')->nullable();
            $table->string('company_name')->nullable();

            $table->string('status', 16)->default('pending');
            $table->boolean('is_featured')->default(false);

            $table->foreignId('reviewed_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('reviewed_at')->nullable();
            $table->text('rejection_reason')->nullable();

            $table->timestamps();

            $table->index(['status', 'is_featured']);
            $table->index('client_id');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('testimonials');
    }
};