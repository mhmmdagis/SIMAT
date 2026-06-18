<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Infrastructure;
use App\Models\Region;
use App\Support\TenantContext;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class InfrastructureController extends Controller
{
    public function publicIndex(Request $request, TenantContext $tenantContext): JsonResponse
    {
        $region = $tenantContext->region();

        if ($region === null) {
            return $this->regionNotFoundResponse();
        }

        $regionIds = $this->resolvePublicRegionIds($region);
        $requestedRegionId = (string) $request->query('region_id', '');

        $infrastructureQuery = Infrastructure::query()->whereIn('region_id', $regionIds);
        if ($requestedRegionId !== '' && collect($regionIds)->contains($requestedRegionId)) {
            $infrastructureQuery->where('region_id', $requestedRegionId);
        }
        $this->applyCommonFilters($infrastructureQuery, $request, 'name');
        $this->applySorting($infrastructureQuery, $request);
        $items = $infrastructureQuery->paginate($this->resolvePerPage($request));

        return $this->paginatedResponse('Daftar infrastruktur berhasil diambil.', $items);
    }

    public function publicShow(TenantContext $tenantContext, int $id): JsonResponse
    {
        $region = $tenantContext->region();

        if ($region === null) {
            return $this->regionNotFoundResponse();
        }

        $regionIds = $this->resolvePublicRegionIds($region);

        $item = Infrastructure::query()
            ->whereIn('region_id', $regionIds)
            ->find($id);

        if ($item === null) {
            return $this->errorResponse('Infrastruktur tidak ditemukan.', [], 404);
        }

        return $this->successResponse('Detail infrastruktur berhasil diambil.', $item);
    }

    public function kecamatanIndex(Request $request): JsonResponse
    {
        $desaRegionIds = Region::query()->where('type', 'desa')->pluck('id');
        $kecRegionIds = Region::query()->where('type', 'kecamatan')->pluck('id');
        $allowedRegionIds = $desaRegionIds->merge($kecRegionIds);

        $infrastructureQuery = Infrastructure::query()->whereIn('region_id', $allowedRegionIds);
        $requestedRegionId = (string) $request->query('region_id', '');
        if ($requestedRegionId !== '' && $allowedRegionIds->contains($requestedRegionId)) {
            $infrastructureQuery->where('region_id', $requestedRegionId);
        }
        $this->applyCommonFilters($infrastructureQuery, $request, 'name');
        $this->applySorting($infrastructureQuery, $request);
        $items = $infrastructureQuery->paginate($this->resolvePerPage($request));

        $items->getCollection()->transform(function (Infrastructure $item) {
            $item->region = Region::query()
                ->select(['id', 'name', 'type'])
                ->find($item->region_id);
            return $item;
        });

        return $this->paginatedResponse('Daftar infrastruktur kecamatan berhasil diambil.', $items);
    }

    public function kecamatanStore(Request $request): JsonResponse
    {
        $desaRegionIds = Region::query()->where('type', 'desa')->pluck('id');
        $kecRegionIds = Region::query()->where('type', 'kecamatan')->pluck('id');
        $allowedRegionIds = $desaRegionIds->merge($kecRegionIds);

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'category' => ['required', 'string', 'max:255'],
            'condition' => ['nullable', 'string', 'in:Good,Fair,Poor'],
            'address' => ['required', 'string'],
            'latitude' => ['required', 'string', 'max:255'],
            'longitude' => ['required', 'string', 'max:255'],
            'thumbnail' => ['required', 'string', 'max:255'],
            'gallery' => ['nullable', 'array'],
            'description' => ['required', 'string'],
            'region_id' => ['nullable', 'string', 'max:255'],
        ]);

        if (!empty($validated['region_id']) && !$allowedRegionIds->contains($validated['region_id'])) {
            return $this->errorResponse('Wilayah yang dipilih tidak valid untuk kecamatan.', [], 422);
        }

        $regionId = !empty($validated['region_id']) ? $validated['region_id'] : 'kec_main';

        $item = new Infrastructure();
        $item->fill([
            'region_id' => $regionId,
            'name' => $validated['name'],
            'category' => $validated['category'],
            'condition' => $validated['condition'] ?? 'Good',
            'address' => $validated['address'],
            'latitude' => $validated['latitude'],
            'longitude' => $validated['longitude'],
            'thumbnail' => $validated['thumbnail'],
            'gallery' => $validated['gallery'] ?? null,
            'description' => $validated['description'],
            'slug' => $this->generateSlug($validated['name']),
        ]);

        $item->save();

        $item->region = Region::query()->select(['id', 'name', 'type'])->find($item->region_id);

        return $this->successResponse('Infrastruktur kecamatan berhasil dibuat.', $item, 201);
    }

    public function kecamatanShow(int $id): JsonResponse
    {
        $desaRegionIds = Region::query()->where('type', 'desa')->pluck('id');
        $kecRegionIds = Region::query()->where('type', 'kecamatan')->pluck('id');
        $allowedRegionIds = $desaRegionIds->merge($kecRegionIds);

        $item = Infrastructure::query()
            ->whereIn('region_id', $allowedRegionIds)
            ->find($id);

        if ($item === null) {
            return $this->errorResponse('Infrastruktur tidak ditemukan.', [], 404);
        }

        $item->region = Region::query()
            ->select(['id', 'name', 'type'])
            ->find($item->region_id);

        return $this->successResponse('Detail infrastruktur kecamatan berhasil diambil.', $item);
    }

    public function kecamatanDestroy(int $id): JsonResponse
    {
        $desaRegionIds = Region::query()->where('type', 'desa')->pluck('id');
        $kecRegionIds = Region::query()->where('type', 'kecamatan')->pluck('id');
        $allowedRegionIds = $desaRegionIds->merge($kecRegionIds);

        $item = Infrastructure::query()
            ->whereIn('region_id', $allowedRegionIds)
            ->find($id);

        if ($item === null) {
            return $this->errorResponse('Infrastruktur tidak ditemukan.', [], 404);
        }

        $item->delete();

        return $this->successResponse('Infrastruktur berhasil dihapus.');
    }

    public function kecamatanUpdate(Request $request, int $id): JsonResponse
    {
        $desaRegionIds = Region::query()->where('type', 'desa')->pluck('id');
        $kecRegionIds = Region::query()->where('type', 'kecamatan')->pluck('id');
        $allowedRegionIds = $desaRegionIds->merge($kecRegionIds);

        $item = Infrastructure::query()
            ->whereIn('region_id', $allowedRegionIds)
            ->find($id);

        if ($item === null) {
            return $this->errorResponse('Infrastruktur tidak ditemukan.', [], 404);
        }

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'category' => ['required', 'string', 'max:255'],
            'condition' => ['nullable', 'string', 'in:Good,Fair,Poor'],
            'address' => ['required', 'string'],
            'latitude' => ['required', 'string', 'max:255'],
            'longitude' => ['required', 'string', 'max:255'],
            'thumbnail' => ['required', 'string', 'max:255'],
            'gallery' => ['nullable', 'array'],
            'description' => ['required', 'string'],
            'region_id' => ['nullable', 'string', 'max:255'],
        ]);

        if (!empty($validated['region_id']) && !$allowedRegionIds->contains($validated['region_id'])) {
            return $this->errorResponse('Wilayah yang dipilih tidak valid untuk kecamatan.', [], 422);
        }

        $item->fill([
            'name' => $validated['name'],
            'category' => $validated['category'],
            'condition' => $validated['condition'] ?? 'Good',
            'address' => $validated['address'],
            'latitude' => $validated['latitude'],
            'longitude' => $validated['longitude'],
            'thumbnail' => $validated['thumbnail'],
            'gallery' => $validated['gallery'] ?? null,
            'description' => $validated['description'],
            'slug' => $this->generateSlug($validated['name'], $item->id),
        ]);

        if (!empty($validated['region_id'])) {
            $item->region_id = $validated['region_id'];
        }

        $item->save();

        $item->region = Region::query()->select(['id', 'name', 'type'])->find($item->region_id);

        return $this->successResponse('Infrastruktur kecamatan berhasil diperbarui.', $item);
    }

    public function kecamatanSummary(Request $request): JsonResponse
    {
        $summaryQuery = Infrastructure::query()
            ->selectRaw('region_id, count(*) as total_infrastructures')
            ->groupBy('region_id');

        $regionId = $request->query('region_id');
        if (is_string($regionId) && $regionId !== '') {
            $summaryQuery->where('region_id', $regionId);
        }

        $month = $request->query('month');
        $year = $request->query('year');
        if ($month !== null && $month !== '' && $year !== null && $year !== '') {
            $summaryQuery->whereMonth('created_at', $month)->whereYear('created_at', $year);
        }

        $summary = $summaryQuery->get()
            ->map(function ($row) {
                $region = Region::query()->select(['id', 'name', 'type'])->find($row->region_id);

                return [
                    'region_id' => $row->region_id,
                    'region_name' => $region?->name,
                    'region_type' => $region?->type,
                    'total_infrastructures' => (int) $row->total_infrastructures,
                ];
            });

        return $this->successResponse('Rekap infrastruktur kecamatan berhasil diambil.', $summary);
    }

    public function conditionsSummary(Request $request): JsonResponse
    {
        $good = Infrastructure::query()->where('condition', 'Good')->count();
        $fair = Infrastructure::query()->where('condition', 'Fair')->count();
        $poor = Infrastructure::query()->where('condition', 'Poor')->count();
        $total = $good + $fair + $poor;

        if ($total === 0) {
            return $this->successResponse('Rekap kondisi infrastruktur (mockup) berhasil diambil.', [
                'Good' => 109,
                'Fair' => 13,
                'Poor' => 6,
                'total' => 128,
                'is_mock' => true,
            ]);
        }

        return $this->successResponse('Rekap kondisi infrastruktur berhasil diambil.', [
            'Good' => $good,
            'Fair' => $fair,
            'Poor' => $poor,
            'total' => $total,
            'is_mock' => false,
        ]);
    }

    public function kecamatanFeed(Request $request): JsonResponse
    {
        $desaRegionIds = Region::query()
            ->where('type', 'desa')
            ->pluck('id');

        $feedQuery = Infrastructure::query()->whereIn('region_id', $desaRegionIds);
        $this->applyCommonFilters($feedQuery, $request, 'name');
        $this->applySorting($feedQuery, $request);

        $regionId = $request->query('region_id');
        if (is_string($regionId) && $regionId !== '') {
            $feedQuery->where('region_id', $regionId);
        }

        $items = $feedQuery
            ->limit($this->resolveFeedLimit($request))
            ->get()
            ->map(function (Infrastructure $item) {
                $region = Region::query()
                    ->select(['id', 'name', 'type'])
                    ->find($item->region_id);

                return [
                    'id' => $item->id,
                    'region_id' => $item->region_id,
                    'region_name' => $region?->name,
                    'name' => $item->name,
                    'category' => $item->category,
                    'address' => $item->address,
                    'description' => $item->description,
                    'thumbnail' => $item->thumbnail,
                    'slug' => $item->slug,
                    'created_at' => $item->created_at,
                ];
            });

        return $this->successResponse('Feed infrastruktur desa untuk kecamatan berhasil diambil.', $items);
    }

    private function generateSlug(string $name, ?int $ignoreId = null): string
    {
        $base = Str::slug($name);
        $slug = $base !== '' ? $base : 'infrastruktur';
        $counter = 1;

        while ($this->slugExists($slug, $ignoreId)) {
            $slug = $base . '-' . $counter;
            $counter++;
        }

        return $slug;
    }

    private function slugExists(string $slug, ?int $ignoreId = null): bool
    {
        $query = Infrastructure::query()->where('slug', $slug);
        if ($ignoreId !== null) {
            $query->where('id', '!=', $ignoreId);
        }

        return $query->exists();
    }

    private function resolvePublicRegionIds(Region $region): array|\Illuminate\Support\Collection
    {
        if ($region->type !== 'kecamatan') {
            return [$region->id];
        }

        return Region::query()
            ->where('type', 'desa')
            ->pluck('id')
            ->concat([$region->id]);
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
        $allowedSortBy = ['created_at', 'name', 'category'];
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

    private function resolveFeedLimit(Request $request): int
    {
        $limit = (int) $request->query('limit', 20);
        return max(1, min($limit, 100));
    }

    private function regionNotFoundResponse(): JsonResponse
    {
        return $this->errorResponse('Region tidak ditemukan untuk host ini.', [], 404);
    }
}
