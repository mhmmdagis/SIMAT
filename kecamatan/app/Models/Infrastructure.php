<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Infrastructure extends Model
{
    protected $fillable = [
        'region_id',
        'name',
        'category',
        'condition',
        'address',
        'latitude',
        'longitude',
        'thumbnail',
        'gallery',
        'description',
        'slug',
    ];

    protected $casts = [
        'gallery' => 'array',
    ];
}

