<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('case_studies', function (Blueprint $table) {
            $table->id();
            $table->foreignId('client_id')->nullable()->constrained()->nullOnDelete();

            $table->string('title');
            $table->string('slug')->unique();
            $table->string('industry')->nullable();
            $table->text('excerpt')->nullable();
            $table->longText('body')->nullable();

            // Metrics like [{"label":"Traffic","value":"+240%"}, ...]
            $table->json('results')->nullable();

            $table->string('logo_path')->nullable();
            $table->string('cover_image_path')->nullable();

            $table->string('status', 16)->default('draft');
            $table->boolean('is_featured')->default(false);
            $table->timestamp('published_at')->nullable();

            $table->timestamps();

            $table->index(['status', 'is_featured']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('case_studies');
    }
};