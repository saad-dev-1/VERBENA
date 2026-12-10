<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // An invoice raised for a plan upgrade; the plan switches once it is paid.
        Schema::table('invoices', function (Blueprint $table) {
            $table->string('plan')->nullable()->after('amount');
        });

        // Only requests the AI writes count toward the monthly plan limits.
        Schema::table('content_requests', function (Blueprint $table) {
            $table->boolean('is_ai_generated')->default(false)->after('status');
            $table->index(['client_id', 'type', 'created_at']);
        });
    }

    public function down(): void
    {
        Schema::table('content_requests', function (Blueprint $table) {
            $table->dropIndex(['client_id', 'type', 'created_at']);
            $table->dropColumn('is_ai_generated');
        });

        Schema::table('invoices', function (Blueprint $table) {
            $table->dropColumn('plan');
        });
    }
};
