<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Boundary;
use App\Models\Region;
use App\Support\TenantContext;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class BoundaryController extends Controller
{
    /**
     * Ambil batas wilayah untuk halaman publik (berdasarkan tenant/region).
     */
    public function publicShow(TenantContext $tenantContext): JsonResponse
    {
        $region = $tenantContext->region();

        if ($region === null) {
            return $this->errorResponse('Region tidak ditemukan untuk host ini.', [], 404);
        }

        $boundary = Boundary::query()
            ->where('region_id', $region->id)
            ->first();

        if ($boundary === null) {
            return $this->successResponse('Batas wilayah belum tersedia.', null);
        }

        return $this->successResponse('Batas wilayah berhasil diambil.', $boundary);
    }



    /**
     * Ambil batas wilayah oleh admin kecamatan (semua desa).
     */
    public function kecamatanIndex(Request $request): JsonResponse
    {
        $desaRegionIds = Region::query()->where('type', 'desa')->pluck('id');
        $requestedRegionId = (string) $request->query('region_id', '');

        $query = Boundary::query()->whereIn('region_id', $desaRegionIds);

        if ($requestedRegionId !== '' && $desaRegionIds->contains($requestedRegionId)) {
            $query->where('region_id', $requestedRegionId);
        }

        $boundaries = $query->get()->map(function (Boundary $b) {
            $b->region = Region::query()->select(['id', 'name', 'type'])->find($b->region_id);
            return $b;
        });

        return $this->successResponse('Batas wilayah desa berhasil diambil.', $boundaries);
    }

    /**
     * Simpan atau perbarui batas wilayah oleh admin kecamatan.
     */
    public function kecamatanUpsert(Request $request): JsonResponse
    {
        $desaRegionIds = Region::query()->where('type', 'desa')->pluck('id');

        $validated = $request->validate([
            'region_id'                 => ['required', 'string'],
            'northern'                  => ['required', 'string', 'max:255'],
            'southern'                  => ['required', 'string', 'max:255'],
            'eastern'                   => ['required', 'string', 'max:255'],
            'western'                   => ['required', 'string', 'max:255'],
            'range_to_district_capital' => ['nullable', 'string', 'max:255'],
            'range_to_city_capital'     => ['nullable', 'string', 'max:255'],
        ]);

        if (!$desaRegionIds->contains($validated['region_id'])) {
            return $this->errorResponse('Wilayah yang dipilih tidak valid.', [], 422);
        }

        $boundary = Boundary::query()->updateOrCreate(
            ['region_id' => $validated['region_id']],
            $validated
        );

        $boundary->region = Region::query()->select(['id', 'name', 'type'])->find($boundary->region_id);

        return $this->successResponse('Batas wilayah berhasil disimpan.', $boundary);
    }

}
