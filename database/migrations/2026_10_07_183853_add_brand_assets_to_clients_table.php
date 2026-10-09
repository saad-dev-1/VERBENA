<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('clients', function (Blueprint $table) {
            $table->string('logo_path')->nullable()->after('company_description');
            $table->string('style_guide_path')->nullable()->after('logo_path');
            $table->json('brand_colors')->nullable()->after('style_guide_path');
        });
    }

    public function down(): void
    {
        Schema::table('clients', function (Blueprint $table) {
            $table->dropColumn(['logo_path', 'style_guide_path', 'brand_colors']);
        });
    }
};