<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\PublicService;
use App\Models\Region;
use App\Support\TenantContext;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class PublicServiceController extends Controller
{
    public function publicIndex(Request $request, TenantContext $tenantContext): JsonResponse
    {
        $region = $tenantContext->region();

        if ($region === null) {
            return $this->regionNotFoundResponse();
        }

        $regionIds = $this->resolvePublicRegionIds($region);
        $requestedRegionId = (string) $request->query('region_id', '');

        $query = PublicService::query()->whereIn('region_id', $regionIds);
        if ($requestedRegionId !== '' && collect($regionIds)->contains($requestedRegionId)) {
            $query->where('region_id', $requestedRegionId);
        }
        $this->applyCommonFilters($query, $request, 'title');
        $this->applySorting($query, $request);
        $items = $query->paginate($this->resolvePerPage($request));

        return $this->paginatedResponse('Daftar layanan publik berhasil diambil.', $items);
    }

    public function publicShow(TenantContext $tenantContext, int $id): JsonResponse
    {
        $region = $tenantContext->region();

        if ($region === null) {
            return $this->regionNotFoundResponse();
        }

        $regionIds = $this->resolvePublicRegionIds($region);

        $item = PublicService::query()
            ->whereIn('region_id', $regionIds)
            ->find($id);

        if ($item === null) {
            return $this->errorResponse('Layanan publik tidak ditemukan.', [], 404);
        }

        return $this->successResponse('Detail layanan publik berhasil diambil.', $item);
    }


    public function kecamatanIndex(Request $request): JsonResponse
    {
        $desaRegionIds = Region::query()->where('type', 'desa')->pluck('id');
        $kecRegionIds = Region::query()->where('type', 'kecamatan')->pluck('id');
        $allowedRegionIds = $desaRegionIds->merge($kecRegionIds);

        $query = PublicService::query()->whereIn('region_id', $allowedRegionIds);
        $requestedRegionId = (string) $request->query('region_id', '');
        if ($requestedRegionId !== '' && $allowedRegionIds->contains($requestedRegionId)) {
            $query->where('region_id', $requestedRegionId);
        }
        $this->applyCommonFilters($query, $request, 'title');
        $this->applySorting($query, $request);
        $items = $query->paginate($this->resolvePerPage($request));

        $items->getCollection()->transform(function (PublicService $item) {
            $item->region = Region::query()
                ->select(['id', 'name', 'type'])
                ->find($item->region_id);
            return $item;
        });

        return $this->paginatedResponse('Daftar layanan publik kecamatan berhasil diambil.', $items);
    }

    public function kecamatanStore(Request $request): JsonResponse
    {
        $desaRegionIds = Region::query()->where('type', 'desa')->pluck('id');
        $kecRegionIds = Region::query()->where('type', 'kecamatan')->pluck('id');
        $allowedRegionIds = $desaRegionIds->merge($kecRegionIds);

        $validated = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'description' => ['required', 'string'],
            'duration' => ['required', 'string', 'max:255'],
            'cost' => ['required', 'string', 'max:255'],
            'location' => ['required', 'string', 'max:255'],
            'requirements' => ['required', 'array'],
            'procedures' => ['required', 'array'],
            'tips' => ['nullable', 'string'],
            'form_name' => ['nullable', 'string', 'max:255'],
            'form_pdf_path' => ['nullable', 'string', 'max:255'],
            'icon' => ['nullable', 'string', 'max:255'],
            'region_id' => ['required', 'string', 'max:255'],
        ]);

        if (!$allowedRegionIds->contains($validated['region_id'])) {
            return $this->errorResponse('Wilayah yang dipilih tidak valid untuk kecamatan.', [], 422);
        }

        $item = PublicService::query()->create([
            'region_id' => $validated['region_id'],
            'title' => $validated['title'],
            'description' => $validated['description'],
            'duration' => $validated['duration'],
            'cost' => $validated['cost'],
            'location' => $validated['location'],
            'requirements' => $validated['requirements'],
            'procedures' => $validated['procedures'],
            'tips' => $validated['tips'] ?? null,
            'form_name' => $validated['form_name'] ?? null,
            'form_pdf_path' => $validated['form_pdf_path'] ?? null,
            'icon' => $validated['icon'] ?? 'FileText',
            'slug' => $this->generateSlug($validated['title']),
        ]);

        $item->region = Region::query()->select(['id', 'name', 'type'])->find($item->region_id);

        return $this->successResponse('Layanan publik kecamatan berhasil dibuat.', $item, 201);
    }

    public function kecamatanUpdate(Request $request, int $id): JsonResponse
    {
        $desaRegionIds = Region::query()->where('type', 'desa')->pluck('id');
        $kecRegionIds = Region::query()->where('type', 'kecamatan')->pluck('id');
        $allowedRegionIds = $desaRegionIds->merge($kecRegionIds);

        $item = PublicService::query()
            ->whereIn('region_id', $allowedRegionIds)
            ->find($id);

        if ($item === null) {
            return $this->errorResponse('Layanan publik tidak ditemukan.', [], 404);
        }

        $validated = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'description' => ['required', 'string'],
            'duration' => ['required', 'string', 'max:255'],
            'cost' => ['required', 'string', 'max:255'],
            'location' => ['required', 'string', 'max:255'],
            'requirements' => ['required', 'array'],
            'procedures' => ['required', 'array'],
            'tips' => ['nullable', 'string'],
            'form_name' => ['nullable', 'string', 'max:255'],
            'form_pdf_path' => ['nullable', 'string', 'max:255'],
            'icon' => ['nullable', 'string', 'max:255'],
            'region_id' => ['nullable', 'string', 'max:255'],
        ]);

        if (!empty($validated['region_id']) && !$allowedRegionIds->contains($validated['region_id'])) {
            return $this->errorResponse('Wilayah yang dipilih tidak valid untuk kecamatan.', [], 422);
        }

        $item->fill([
            'title' => $validated['title'],
            'description' => $validated['description'],
            'duration' => $validated['duration'],
            'cost' => $validated['cost'],
            'location' => $validated['location'],
            'requirements' => $validated['requirements'],
            'procedures' => $validated['procedures'],
            'tips' => $validated['tips'] ?? null,
            'form_name' => $validated['form_name'] ?? null,
            'form_pdf_path' => $validated['form_pdf_path'] ?? null,
            'icon' => $validated['icon'] ?? 'FileText',
            'slug' => $this->generateSlug($validated['title'], $item->id),
        ]);

        if (!empty($validated['region_id'])) {
            $item->region_id = $validated['region_id'];
        }

        $item->save();

        $item->region = Region::query()->select(['id', 'name', 'type'])->find($item->region_id);

        return $this->successResponse('Layanan publik kecamatan berhasil diperbarui.', $item);
    }

    public function kecamatanDestroy(int $id): JsonResponse
    {
        $desaRegionIds = Region::query()->where('type', 'desa')->pluck('id');
        $kecRegionIds = Region::query()->where('type', 'kecamatan')->pluck('id');
        $allowedRegionIds = $desaRegionIds->merge($kecRegionIds);

        $item = PublicService::query()
            ->whereIn('region_id', $allowedRegionIds)
            ->find($id);

        if ($item === null) {
            return $this->errorResponse('Layanan publik tidak ditemukan.', [], 404);
        }

        $item->delete();

        return $this->successResponse('Layanan publik berhasil dihapus.');
    }

    public function uploadPdf(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'pdf' => ['required', 'file', 'mimes:pdf', 'max:5120'],
        ]);

        $file = $validated['pdf'];
        $fileName = time() . '_' . Str::random(8) . '.' . $file->getClientOriginalExtension();
        $filePath = $file->storeAs('forms', $fileName, 'public');

        $pdfUrl = asset('storage/' . $filePath);

        return $this->successResponse('Formulir PDF berhasil diunggah.', ['path' => $pdfUrl], 201);
    }



    private function generateSlug(string $title, ?int $ignoreId = null): string
    {
        $base = Str::slug($title);
        $slug = $base !== '' ? $base : 'layanan';
        $counter = 1;

        while ($this->slugExists($slug, $ignoreId)) {
            $slug = $base . '-' . $counter;
            $counter++;
        }

        return $slug;
    }

    private function slugExists(string $slug, ?int $ignoreId = null): bool
    {
        $query = PublicService::query()->where('slug', $slug);

        if ($ignoreId !== null) {
            $query->where('id', '!=', $ignoreId);
        }

        return $query->exists();
    }

    private function resolvePublicRegionIds(Region $region)
    {
        // Each region (kecamatan or desa) shows only its own services.
        // Previously, kecamatan host showed ALL desa services causing duplicate titles.
        return [$region->id];
    }

    private function applyCommonFilters(Builder $query, Request $request, string $searchColumn): void
    {
        $keyword = trim((string) $request->query('keyword', ''));
        if ($keyword !== '') {
            $query->where($searchColumn, 'like', '%' . $keyword . '%');
        }

        $startDate = $request->query('start_date');
        if (is_string($startDate) && $startDate !== '') {
            $query->whereDate('created_at', '>=', $startDate);
        }

        $endDate = $request->query('end_date');
        if (is_string($endDate) && $endDate !== '') {
            $query->whereDate('created_at', '<=', $endDate);
        }
    }

    private function applySorting(Builder $query, Request $request): void
    {
        $sortBy = (string) $request->query('sort_by', 'created_at');
        $allowedSortBy = ['created_at', 'title'];
        $sortBy = in_array($sortBy, $allowedSortBy, true) ? $sortBy : 'created_at';

        $sortOrder = strtolower((string) $request->query('sort_order', 'desc'));
        $sortOrder = in_array($sortOrder, ['asc', 'desc'], true) ? $sortOrder : 'desc';

        $query->orderBy($sortBy, $sortOrder);
    }

    private function resolvePerPage(Request $request): int
    {
        $perPage = (int) $request->query('per_page', 10);
        return max(1, min($perPage, 50));
    }

    private function regionNotFoundResponse(): JsonResponse
    {
        return $this->errorResponse('Region tidak ditemukan untuk host ini.', [], 404);
    }
}
