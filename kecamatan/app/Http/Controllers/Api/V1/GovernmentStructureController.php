<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\GovernmentStructure;
use App\Models\Region;
use App\Support\TenantContext;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class GovernmentStructureController extends Controller
{
    /**
     * Ambil struktur pemerintahan untuk halaman publik.
     */
    public function publicIndex(TenantContext $tenantContext): JsonResponse
    {
        $region = $tenantContext->region();

        if ($region === null) {
            return $this->errorResponse('Region tidak ditemukan untuk host ini.', [], 404);
        }

        $structures = GovernmentStructure::query()
            ->where('region_id', $region->id)
            ->orderBy('order')
            ->get();

        return $this->successResponse('Struktur pemerintahan berhasil diambil.', $structures);
    }

    /**
     * Ambil semua struktur pemerintahan untuk admin kecamatan.
     */
    public function kecamatanIndex(Request $request): JsonResponse
    {
        $desaRegionIds = Region::query()->where('type', 'desa')->pluck('id');
        $kecRegionIds = Region::query()->where('type', 'kecamatan')->pluck('id');
        $allowedRegionIds = $desaRegionIds->merge($kecRegionIds);

        $requestedRegionId = (string) $request->query('region_id', '');

        $query = GovernmentStructure::query()->whereIn('region_id', $allowedRegionIds)->orderBy('order');

        if ($requestedRegionId !== '' && $allowedRegionIds->contains($requestedRegionId)) {
            $query->where('region_id', $requestedRegionId);
        }

        $structures = $query->get()->map(function (GovernmentStructure $s) {
            $s->region = Region::query()->select(['id', 'name', 'type'])->find($s->region_id);
            return $s;
        });

        return $this->successResponse('Struktur pemerintahan kecamatan berhasil diambil.', $structures);
    }

    /**
     * Tambah anggota struktur oleh admin kecamatan.
     */
    public function kecamatanStore(Request $request): JsonResponse
    {
        $desaRegionIds = Region::query()->where('type', 'desa')->pluck('id');
        $kecRegionIds = Region::query()->where('type', 'kecamatan')->pluck('id');
        $allowedRegionIds = $desaRegionIds->merge($kecRegionIds);

        $validated = $request->validate([
            'region_id' => ['required', 'string'],
            'title'     => ['required', 'string', 'max:255'],
            'name'      => ['required', 'string', 'max:255'],
            'nip'       => ['nullable', 'string', 'max:255'],
            'level'     => ['required', 'string', 'in:head,secretary,subag,kasi,functional'],
            'order'     => ['nullable', 'integer'],
            'image'     => ['nullable', 'string', 'max:500'],
        ]);

        if (!$allowedRegionIds->contains($validated['region_id'])) {
            return $this->errorResponse('Wilayah yang dipilih tidak valid.', [], 422);
        }

        $item = GovernmentStructure::query()->create([
            'region_id' => $validated['region_id'],
            'title'     => $validated['title'],
            'name'      => $validated['name'],
            'nip'       => $validated['nip'] ?? null,
            'level'     => $validated['level'],
            'order'     => $validated['order'] ?? 0,
            'image'     => $validated['image'] ?? null,
        ]);

        return $this->successResponse('Anggota struktur berhasil ditambahkan.', $item, 201);
    }

    /**
     * Perbarui anggota struktur oleh admin kecamatan.
     */
    public function kecamatanUpdate(Request $request, int $id): JsonResponse
    {
        $desaRegionIds = Region::query()->where('type', 'desa')->pluck('id');
        $kecRegionIds = Region::query()->where('type', 'kecamatan')->pluck('id');
        $allowedRegionIds = $desaRegionIds->merge($kecRegionIds);

        $item = GovernmentStructure::query()
            ->whereIn('region_id', $allowedRegionIds)
            ->find($id);

        if ($item === null) {
            return $this->errorResponse('Anggota struktur tidak ditemukan.', [], 404);
        }

        $validated = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'name'  => ['required', 'string', 'max:255'],
            'nip'   => ['nullable', 'string', 'max:255'],
            'level' => ['required', 'string', 'in:head,secretary,subag,kasi,functional'],
            'order' => ['nullable', 'integer'],
            'image' => ['nullable', 'string', 'max:500'],
        ]);

        $item->update($validated);

        return $this->successResponse('Anggota struktur berhasil diperbarui.', $item);
    }

    /**
     * Hapus anggota struktur oleh admin kecamatan.
     */
    public function kecamatanDestroy(int $id): JsonResponse
    {
        $desaRegionIds = Region::query()->where('type', 'desa')->pluck('id');
        $kecRegionIds = Region::query()->where('type', 'kecamatan')->pluck('id');
        $allowedRegionIds = $desaRegionIds->merge($kecRegionIds);

        $item = GovernmentStructure::query()
            ->whereIn('region_id', $allowedRegionIds)
            ->find($id);

        if ($item === null) {
            return $this->errorResponse('Anggota struktur tidak ditemukan.', [], 404);
        }

        $item->delete();

        return $this->successResponse('Anggota struktur berhasil dihapus.');
    }

    /**
     * Upload foto anggota struktur pemerintahan.
     */
    public function uploadPhoto(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'photo' => ['required', 'file', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
        ]);

        $file = $validated['photo'];
        $fileName = time() . '_' . Str::random(8) . '.' . $file->getClientOriginalExtension();
        $filePath = $file->storeAs('aparatur', $fileName, 'public');

        $photoUrl = asset('storage/' . $filePath);

        return $this->successResponse('Foto aparatur berhasil diunggah.', ['path' => $photoUrl], 201);
    }
}
