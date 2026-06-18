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
        Schema::create('public_services', function (Blueprint $table) {
            $table->id();
            $table->string('region_id');
            $table->string('title');
            $table->string('slug');
            $table->text('description');
            $table->string('duration');
            $table->string('cost');
            $table->string('location');
            $table->json('requirements');
            $table->json('procedures');
            $table->text('tips')->nullable();
            $table->string('form_name')->nullable();
            $table->string('form_pdf_path')->nullable();
            $table->string('icon')->nullable();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('public_services');
    }
};
