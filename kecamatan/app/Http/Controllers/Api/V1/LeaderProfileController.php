<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\LeaderProfile;
use App\Models\Region;
use App\Support\TenantContext;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class LeaderProfileController extends Controller
{
    /**
     * Ambil profil pimpinan untuk halaman publik (berdasarkan tenant/region).
     */
    public function publicShow(TenantContext $tenantContext): JsonResponse
    {
        $region = $tenantContext->region();

        if ($region === null) {
            return $this->errorResponse('Region tidak ditemukan untuk host ini.', [], 404);
        }

        $profile = LeaderProfile::query()
            ->where('region_id', $region->id)
            ->first();

        if ($profile === null) {
            return $this->successResponse('Profil pimpinan belum tersedia.', null);
        }

        return $this->successResponse('Profil pimpinan berhasil diambil.', $profile);
    }



    /**
     * Upload foto pimpinan.
     */
    public function uploadPhoto(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'photo' => ['required', 'file', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
        ]);

        $file = $validated['photo'];
        $fileName = time() . '_' . Str::random(8) . '.' . $file->getClientOriginalExtension();
        $filePath = $file->storeAs('leaders', $fileName, 'public');

        $photoUrl = asset('storage/' . $filePath);

        return $this->successResponse('Foto pimpinan berhasil diunggah.', ['path' => $photoUrl], 201);
    }

    /**
     * Ambil profil pimpinan oleh admin kecamatan (semua desa).
     */
    public function kecamatanIndex(Request $request): JsonResponse
    {
        $desaRegionIds = Region::query()->where('type', 'desa')->pluck('id');

        $requestedRegionId = (string) $request->query('region_id', '');

        $query = LeaderProfile::query()->whereIn('region_id', $desaRegionIds);

        if ($requestedRegionId !== '' && $desaRegionIds->contains($requestedRegionId)) {
            $query->where('region_id', $requestedRegionId);
        }

        $profiles = $query->get()->map(function (LeaderProfile $p) {
            $p->region = Region::query()->select(['id', 'name', 'type'])->find($p->region_id);
            return $p;
        });

        return $this->successResponse('Profil pimpinan desa berhasil diambil.', $profiles);
    }

    /**
     * Simpan atau perbarui profil pimpinan oleh admin kecamatan.
     */
    public function kecamatanUpsert(Request $request): JsonResponse
    {
        $desaRegionIds = Region::query()->where('type', 'desa')->pluck('id');

        $validated = $request->validate([
            'region_id'            => ['required', 'string'],
            'camat_name'           => ['required', 'string', 'max:255'],
            'camat_role'           => ['nullable', 'string', 'max:255'],
            'camat_nip'            => ['nullable', 'string', 'max:255'],
            'camat_image'          => ['nullable', 'string', 'max:500'],
            'greeting_text'        => ['nullable', 'string'],
            'vision'               => ['nullable', 'string'],
            'mission'              => ['nullable', 'string'],
            'year_of_service_start' => ['nullable', 'digits:4', 'integer'],
            'year_of_service_end'  => ['nullable', 'digits:4', 'integer'],
        ]);

        if (!$desaRegionIds->contains($validated['region_id'])) {
            return $this->errorResponse('Wilayah yang dipilih tidak valid.', [], 422);
        }

        $profile = LeaderProfile::query()->updateOrCreate(
            ['region_id' => $validated['region_id']],
            $validated
        );

        $profile->region = Region::query()->select(['id', 'name', 'type'])->find($profile->region_id);

        return $this->successResponse('Profil pimpinan berhasil disimpan.', $profile);
    }

}
