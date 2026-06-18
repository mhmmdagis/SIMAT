<?php

namespace App\Support;

use App\Models\Region;

class TenantContext
{
    private ?Region $region = null;

    public function setRegion(?Region $region): void
    {
        $this->region = $region;
    }

    public function region(): ?Region
    {
        return $this->region;
    }
}
