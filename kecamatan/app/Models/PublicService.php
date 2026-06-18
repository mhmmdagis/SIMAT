<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class PublicService extends Model
{
    protected $fillable = [
        'region_id',
        'title',
        'slug',
        'description',
        'duration',
        'cost',
        'location',
        'requirements',
        'procedures',
        'tips',
        'form_name',
        'form_pdf_path',
        'icon',
    ];

    protected $casts = [
        'requirements' => 'array',
        'procedures' => 'array',
    ];
}
