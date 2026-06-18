<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Support\TenantContext;
use Illuminate\Http\JsonResponse;

class PublicProfileController extends Controller
{
    public function show(TenantContext $tenantContext): JsonResponse
    {
        $region = $tenantContext->region();

        if ($region === null) {
            return $this->errorResponse('Region tidak ditemukan untuk host ini.', [], 404);
        }

        return $this->successResponse('Profil region berhasil diambil.', [
            'id' => $region->id,
            'name' => $region->name,
            'type' => $region->type,
            'subdomain' => $region->subdomain,
            'history' => $region->history,
            'address' => $region->address,
            'email' => $region->email,
            'telephone' => $region->telephone,
            'instagram' => $region->instagram,
            'facebook' => $region->facebook,
            'land_area' => $region->land_area,
            'organizational_structure' => $region->organizational_structure,
            'bps_code' => $region->bps_code,
        ]);
    }
}
