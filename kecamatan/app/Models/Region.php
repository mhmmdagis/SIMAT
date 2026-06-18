<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Region extends Model
{
    public $incrementing = false;

    protected $keyType = 'string';

    protected $fillable = [
        'id',
        'name',
        'history',
        'subdomain',
        'address',
        'email',
        'telephone',
        'instagram',
        'facebook',
        'type',
        'land_area',
        'organizational_structure',
        'bps_code',
    ];
}
