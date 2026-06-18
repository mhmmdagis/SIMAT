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
        Schema::create('organization_members', function (Blueprint $table) {
            $table->id();
            $table->string('region_id');
            $table->string('organization_type'); // 'pemerintah' atau 'masyarakat'
            $table->string('position');          // Jabatan dalam lembaga
            $table->string('name');
            $table->string('gender')->default('male'); // 'male' atau 'female'
            $table->string('photo')->nullable();       // URL foto
            $table->integer('order')->default(0);
            $table->timestamps();

            $table->foreign('region_id')->references('id')->on('regions')->onDelete('cascade');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('organization_members');
    }
};
