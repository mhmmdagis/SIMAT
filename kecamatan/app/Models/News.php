<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class News extends Model
{
    public const STATUS_DRAFT = 'draft';
    public const STATUS_PUBLISH = 'publish';

    public static function statuses(): array
    {
        return [self::STATUS_DRAFT, self::STATUS_PUBLISH];
    }

    protected $fillable = [
        'user_id',
        'region_id',
        'title',
        'category',
        'content',
        'thumbnail',
        'slug',
        'visitor',
        'published_at',
        'status',
    ];
}
