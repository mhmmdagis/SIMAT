<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Potency extends Model
{
    protected $fillable = [
        'region_id',
        'name',
        'thumbnail',
        'description',
        'slug',
    ];
}
