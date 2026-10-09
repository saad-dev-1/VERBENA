<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // Add internal_notes + rating to tickets
        Schema::table('support_tickets', function (Blueprint $table) {
            $table->text('internal_notes')->nullable()->after('priority');
            $table->integer('satisfaction_rating')->nullable()->after('internal_notes');
            $table->timestamp('resolved_at')->nullable()->after('satisfaction_rating');
        });

        // Add attachment support to replies
        Schema::table('ticket_replies', function (Blueprint $table) {
            $table->string('attachment_path')->nullable()->after('is_admin');
            $table->string('attachment_name')->nullable()->after('attachment_path');
            $table->boolean('is_internal')->default(false)->after('attachment_name');
        });
    }

    public function down(): void
    {
        Schema::table('support_tickets', function (Blueprint $table) {
            $table->dropColumn(['internal_notes', 'satisfaction_rating', 'resolved_at']);
        });

        Schema::table('ticket_replies', function (Blueprint $table) {
            $table->dropColumn(['attachment_path', 'attachment_name', 'is_internal']);
        });
    }
};