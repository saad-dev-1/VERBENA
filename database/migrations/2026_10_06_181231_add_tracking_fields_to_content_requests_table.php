<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('content_requests', function (Blueprint $table) {
            $table->foreignId('content_piece_id')->nullable()->after('status')
                ->constrained('content_pieces')->nullOnDelete();
            $table->text('error_message')->nullable()->after('content_piece_id');
        });
    }

    public function down(): void
    {
        Schema::table('content_requests', function (Blueprint $table) {
            $table->dropForeign(['content_piece_id']);
            $table->dropColumn(['content_piece_id', 'error_message']);
        });
    }
};