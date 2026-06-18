<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('leader_profiles', function (Blueprint $table) {
            $table->string('camat_role')->nullable()->after('camat_name');
            $table->string('camat_nip')->nullable()->after('camat_role');
            $table->longText('greeting_text')->nullable()->after('camat_nip');
            // Make camat_image nullable and vision/mission nullable too
            $table->text('vision')->nullable()->change();
            $table->text('mission')->nullable()->change();
            $table->string('camat_image')->nullable()->change();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('leader_profiles', function (Blueprint $table) {
            $table->dropColumn(['camat_role', 'camat_nip', 'greeting_text']);
        });
    }
};
