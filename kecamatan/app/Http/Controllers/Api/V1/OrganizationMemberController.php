<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\OrganizationMember;
use App\Models\Region;
use App\Support\TenantContext;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class OrganizationMemberController extends Controller
{
    /**
     * Ambil anggota lembaga untuk halaman publik.
     */
    public function publicIndex(Request $request, TenantContext $tenantContext): JsonResponse
    {
        $region = $tenantContext->region();

        if ($region === null) {
            return $this->errorResponse('Region tidak ditemukan untuk host ini.', [], 404);
        }

        $type = $request->query('type', null); // 'pemerintah' atau 'masyarakat'

        $query = OrganizationMember::query()
            ->where('region_id', $region->id)
            ->orderBy('order');

        if ($type !== null && in_array($type, ['pemerintah', 'masyarakat'], true)) {
            $query->where('organization_type', $type);
        }

        $members = $query->get();

        return $this->successResponse('Anggota lembaga berhasil diambil.', $members);
    }



    /**
     * Upload foto anggota lembaga.
     */
    public function uploadPhoto(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'photo' => ['required', 'file', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
        ]);

        $file = $validated['photo'];
        $fileName = time() . '_' . Str::random(8) . '.' . $file->getClientOriginalExtension();
        $filePath = $file->storeAs('members', $fileName, 'public');

        $photoUrl = asset('storage/' . $filePath);

        return $this->successResponse('Foto anggota berhasil diunggah.', ['path' => $photoUrl], 201);
    }

    /**
     * Admin Kecamatan: Ambil semua anggota lembaga semua desa.
     */
    public function kecamatanIndex(Request $request): JsonResponse
    {
        $desaRegionIds = Region::query()->where('type', 'desa')->pluck('id');
        $requestedRegionId = (string) $request->query('region_id', '');
        $type = $request->query('type', null);

        $query = OrganizationMember::query()
            ->whereIn('region_id', $desaRegionIds)
            ->orderBy('order');

        if ($requestedRegionId !== '' && $desaRegionIds->contains($requestedRegionId)) {
            $query->where('region_id', $requestedRegionId);
        }

        if ($type !== null && in_array($type, ['pemerintah', 'masyarakat'], true)) {
            $query->where('organization_type', $type);
        }

        $members = $query->get()->map(function (OrganizationMember $m) {
            $m->region = Region::query()->select(['id', 'name', 'type'])->find($m->region_id);
            return $m;
        });

        return $this->successResponse('Anggota lembaga kecamatan berhasil diambil.', $members);
    }

    /**
     * Admin Kecamatan: Tambah anggota lembaga untuk desa tertentu.
     */
    public function kecamatanStore(Request $request): JsonResponse
    {
        $desaRegionIds = Region::query()->where('type', 'desa')->pluck('id');

        $validated = $request->validate([
            'region_id'         => ['required', 'string'],
            'organization_type' => ['required', 'string', 'in:pemerintah,masyarakat'],
            'position'          => ['required', 'string', 'max:255'],
            'name'              => ['required', 'string', 'max:255'],
            'gender'            => ['required', 'string', 'in:male,female'],
            'photo'             => ['nullable', 'string', 'max:500'],
            'order'             => ['nullable', 'integer'],
        ]);

        if (!$desaRegionIds->contains($validated['region_id'])) {
            return $this->errorResponse('Wilayah yang dipilih tidak valid.', [], 422);
        }

        $item = OrganizationMember::query()->create($validated);

        return $this->successResponse('Anggota lembaga berhasil ditambahkan.', $item, 201);
    }

    /**
     * Admin Kecamatan: Perbarui anggota lembaga.
     */
    public function kecamatanUpdate(Request $request, int $id): JsonResponse
    {
        $desaRegionIds = Region::query()->where('type', 'desa')->pluck('id');

        $item = OrganizationMember::query()
            ->whereIn('region_id', $desaRegionIds)
            ->find($id);

        if ($item === null) {
            return $this->errorResponse('Anggota lembaga tidak ditemukan.', [], 404);
        }

        $validated = $request->validate([
            'organization_type' => ['required', 'string', 'in:pemerintah,masyarakat'],
            'position'          => ['required', 'string', 'max:255'],
            'name'              => ['required', 'string', 'max:255'],
            'gender'            => ['required', 'string', 'in:male,female'],
            'photo'             => ['nullable', 'string', 'max:500'],
            'order'             => ['nullable', 'integer'],
        ]);

        $item->update($validated);

        return $this->successResponse('Anggota lembaga berhasil diperbarui.', $item);
    }

    /**
     * Admin Kecamatan: Hapus anggota lembaga.
     */
    public function kecamatanDestroy(int $id): JsonResponse
    {
        $desaRegionIds = Region::query()->where('type', 'desa')->pluck('id');

        $item = OrganizationMember::query()
            ->whereIn('region_id', $desaRegionIds)
            ->find($id);

        if ($item === null) {
            return $this->errorResponse('Anggota lembaga tidak ditemukan.', [], 404);
        }

        $item->delete();

        return $this->successResponse('Anggota lembaga berhasil dihapus.');
    }


}
