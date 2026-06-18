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
        Schema::create('leader_profiles', function (Blueprint $table) {
            $table->id();
            $table->string('region_id');
            $table->text('vision');
            $table->text('mission');
            $table->string('camat_image');
            $table->year('year_of_service_start')->nullable();
            $table->year('year_of_service_end')->nullable();
            $table->string('camat_name');
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('leader_profiles');
    }
};
