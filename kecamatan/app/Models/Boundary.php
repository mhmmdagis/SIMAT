<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Boundary extends Model
{
    protected $fillable = [
        'region_id',
        'northern',
        'southern',
        'eastern',
        'western',
        'range_to_district_capital',
        'range_to_city_capital',
    ];
}
