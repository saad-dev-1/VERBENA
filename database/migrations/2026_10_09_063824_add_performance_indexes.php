<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // Content pieces — frequent filters
        Schema::table('content_pieces', function (Blueprint $table) {
            $table->index(['client_id', 'status']);
            $table->index(['client_id', 'created_at']);
            $table->index('status');
            $table->index('type');
            $table->index('slug');
        });

        // Content requests — status tracking
        Schema::table('content_requests', function (Blueprint $table) {
            $table->index(['client_id', 'status']);
            $table->index('status');
            $table->index('created_at');
        });

        // Invoices — revenue queries
        Schema::table('invoices', function (Blueprint $table) {
            $table->index(['client_id', 'status']);
            $table->index(['status', 'paid_at']);
            $table->index('invoice_number');
        });

        // Subscriptions — active checks
        Schema::table('subscriptions', function (Blueprint $table) {
            $table->index(['client_id', 'status']);
            $table->index('status');
        });

        // Support tickets
        Schema::table('support_tickets', function (Blueprint $table) {
            $table->index(['client_id', 'status']);
            $table->index('status');
            $table->index('last_reply_at');
        });

        // Clients
        Schema::table('clients', function (Blueprint $table) {
            $table->index('user_id');
            $table->index('status');
        });

        // Users
        Schema::table('users', function (Blueprint $table) {
            $table->index('email');
        });

        // Blog posts
        Schema::table('blog_posts', function (Blueprint $table) {
            $table->index(['status', 'published_at']);
            $table->index('slug');
            $table->index('category');
        });

        // Contact messages
        Schema::table('contact_messages', function (Blueprint $table) {
            $table->index(['read_at', 'created_at']);
            $table->index('status');
        });
    }

    public function down(): void
    {
        Schema::table('content_pieces', function (Blueprint $table) {
            $table->dropIndex(['client_id', 'status']);
            $table->dropIndex(['client_id', 'created_at']);
            $table->dropIndex(['status']);
            $table->dropIndex(['type']);
            $table->dropIndex(['slug']);
        });

        Schema::table('content_requests', function (Blueprint $table) {
            $table->dropIndex(['client_id', 'status']);
            $table->dropIndex(['status']);
            $table->dropIndex(['created_at']);
        });

        Schema::table('invoices', function (Blueprint $table) {
            $table->dropIndex(['client_id', 'status']);
            $table->dropIndex(['status', 'paid_at']);
            $table->dropIndex(['invoice_number']);
        });

        Schema::table('subscriptions', function (Blueprint $table) {
            $table->dropIndex(['client_id', 'status']);
            $table->dropIndex(['status']);
        });

        Schema::table('support_tickets', function (Blueprint $table) {
            $table->dropIndex(['client_id', 'status']);
            $table->dropIndex(['status']);
            $table->dropIndex(['last_reply_at']);
        });

        Schema::table('clients', function (Blueprint $table) {
            $table->dropIndex(['user_id']);
            $table->dropIndex(['status']);
        });

        Schema::table('users', function (Blueprint $table) {
            $table->dropIndex(['email']);
        });

        Schema::table('blog_posts', function (Blueprint $table) {
            $table->dropIndex(['status', 'published_at']);
            $table->dropIndex(['slug']);
            $table->dropIndex(['category']);
        });

        Schema::table('contact_messages', function (Blueprint $table) {
            $table->dropIndex(['read_at', 'created_at']);
            $table->dropIndex(['status']);
        });
    }
};