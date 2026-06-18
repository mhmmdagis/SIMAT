<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class LeaderProfile extends Model
{
    use HasFactory;

    protected $fillable = [
        'region_id',
        'camat_name',
        'camat_role',
        'camat_nip',
        'camat_image',
        'greeting_text',
        'vision',
        'mission',
        'year_of_service_start',
        'year_of_service_end',
    ];

    public function region()
    {
        return $this->belongsTo(Region::class, 'region_id');
    }
}
