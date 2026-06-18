<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class GovernmentStructure extends Model
{
    use HasFactory;

    protected $fillable = [
        'region_id',
        'title',
        'name',
        'nip',
        'level',
        'order',
        'image',
    ];

    protected $casts = [
        'order' => 'integer',
    ];

    public function region()
    {
        return $this->belongsTo(Region::class, 'region_id');
    }
}
