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
        Schema::create('government_structures', function (Blueprint $table) {
            $table->id();
            $table->string('region_id');
            $table->string('title');       // Jabatan: CAMAT, SEKRETARIS KECAMATAN, KASI TRANTIB, dst
            $table->string('name');        // Nama pejabat
            $table->string('nip')->nullable();
            $table->string('level');       // Level hierarki: 'head', 'secretary', 'subag', 'kasi', 'functional'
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
        Schema::dropIfExists('government_structures');
    }
};
