<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Potency;
use App\Models\Region;
use App\Support\TenantContext;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class PotencyController extends Controller
{
    public function publicIndex(Request $request, TenantContext $tenantContext): JsonResponse
    {
        $region = $tenantContext->region();

        if ($region === null) {
            return $this->regionNotFoundResponse();
        }

        $regionIds = $this->resolvePublicRegionIds($region);
        $requestedRegionId = (string) $request->query('region_id', '');

        $potencyQuery = Potency::query()->whereIn('region_id', $regionIds);
        if ($requestedRegionId !== '' && collect($regionIds)->contains($requestedRegionId)) {
            $potencyQuery->where('region_id', $requestedRegionId);
        }
        $this->applyCommonFilters($potencyQuery, $request, 'name');
        $this->applySorting($potencyQuery, $request);
        $potencies = $potencyQuery->paginate($this->resolvePerPage($request));

        $potencies->getCollection()->transform(function (Potency $item) {
            $item->region = Region::query()
                ->select(['id', 'name', 'type'])
                ->find($item->region_id);
            return $item;
        });

        return $this->paginatedResponse('Daftar potensi berhasil diambil.', $potencies);
    }

    public function publicShow(TenantContext $tenantContext, int $id): JsonResponse
    {
        $region = $tenantContext->region();

        if ($region === null) {
            return $this->regionNotFoundResponse();
        }

        $regionIds = $this->resolvePublicRegionIds($region);

        $potency = Potency::query()
            ->whereIn('region_id', $regionIds)
            ->find($id);

        if ($potency === null) {
            return $this->errorResponse('Potensi tidak ditemukan.', [], 404);
        }

        $potency->region = Region::query()
            ->select(['id', 'name', 'type'])
            ->find($potency->region_id);

        return $this->successResponse('Detail potensi berhasil diambil.', $potency);
    }



    public function kecamatanIndex(Request $request): JsonResponse
    {
        $desaRegionIds = Region::query()
            ->where('type', 'desa')
            ->pluck('id');

        $potencyQuery = Potency::query()->whereIn('region_id', $desaRegionIds);
        $requestedRegionId = (string) $request->query('region_id', '');
        if ($requestedRegionId !== '' && $desaRegionIds->contains($requestedRegionId)) {
            $potencyQuery->where('region_id', $requestedRegionId);
        }
        $this->applyCommonFilters($potencyQuery, $request, 'name');
        $this->applySorting($potencyQuery, $request);
        $potencies = $potencyQuery->paginate($this->resolvePerPage($request));

        $potencies->getCollection()->transform(function (Potency $item) {
            $item->region = Region::query()
                ->select(['id', 'name', 'type'])
                ->find($item->region_id);
            return $item;
        });

        return $this->paginatedResponse('Daftar potensi kecamatan berhasil diambil.', $potencies);
    }

    public function kecamatanShow(int $id): JsonResponse
    {
        $desaRegionIds = Region::query()
            ->where('type', 'desa')
            ->pluck('id');

        $potency = Potency::query()
            ->whereIn('region_id', $desaRegionIds)
            ->find($id);

        if ($potency === null) {
            return $this->errorResponse('Potensi tidak ditemukan.', [], 404);
        }

        $potency->region = Region::query()
            ->select(['id', 'name', 'type'])
            ->find($potency->region_id);

        return $this->successResponse('Detail potensi kecamatan berhasil diambil.', $potency);
    }

    public function kecamatanDestroy(int $id): JsonResponse
    {
        $desaRegionIds = Region::query()
            ->where('type', 'desa')
            ->pluck('id');

        $potency = Potency::query()
            ->whereIn('region_id', $desaRegionIds)
            ->find($id);

        if ($potency === null) {
            return $this->errorResponse('Potensi tidak ditemukan.', [], 404);
        }

        $potency->delete();

        return $this->successResponse('Potensi berhasil dihapus.');
    }

    public function kecamatanUpdate(Request $request, int $id): JsonResponse
    {
        $desaRegionIds = Region::query()
            ->where('type', 'desa')
            ->pluck('id');

        $potency = Potency::query()
            ->whereIn('region_id', $desaRegionIds)
            ->find($id);

        if ($potency === null) {
            return $this->errorResponse('Potensi tidak ditemukan.', [], 404);
        }

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'description' => ['required', 'string'],
            'thumbnail' => ['required', 'string', 'max:255'],
            'region_id' => ['nullable', 'string', 'max:255'],
        ]);

        if (!empty($validated['region_id']) && !$desaRegionIds->contains($validated['region_id'])) {
            return $this->errorResponse('Wilayah yang dipilih tidak valid untuk kecamatan.', [], 422);
        }

        $potency->fill([
            'name' => $validated['name'],
            'description' => $validated['description'],
            'thumbnail' => $validated['thumbnail'],
            'slug' => $this->generateSlug($validated['name'], $potency->id),
        ]);

        if (!empty($validated['region_id'])) {
            $potency->region_id = $validated['region_id'];
        }

        $potency->save();

        $potency->region = Region::query()->select(['id', 'name', 'type'])->find($potency->region_id);

        return $this->successResponse('Potensi kecamatan berhasil diperbarui.', $potency);
    }

    public function kecamatanSummary(Request $request): JsonResponse
    {
        $summaryQuery = Potency::query()
            ->selectRaw('region_id, count(*) as total_potencies')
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
                    'total_potencies' => (int) $row->total_potencies,
                ];
            });

        return $this->successResponse('Rekap potensi kecamatan berhasil diambil.', $summary);
    }

    public function kecamatanFeed(Request $request): JsonResponse
    {
        $desaRegionIds = Region::query()
            ->where('type', 'desa')
            ->pluck('id');

        $feedQuery = Potency::query()->whereIn('region_id', $desaRegionIds);
        $this->applyCommonFilters($feedQuery, $request, 'name');
        $this->applySorting($feedQuery, $request);

        $regionId = $request->query('region_id');
        if (is_string($regionId) && $regionId !== '') {
            $feedQuery->where('region_id', $regionId);
        }

        $items = $feedQuery
            ->limit($this->resolveFeedLimit($request))
            ->get()
            ->map(function (Potency $item) {
                $region = Region::query()
                    ->select(['id', 'name', 'type'])
                    ->find($item->region_id);

                return [
                    'id' => $item->id,
                    'region_id' => $item->region_id,
                    'region_name' => $region?->name,
                    'name' => $item->name,
                    'description' => $item->description,
                    'thumbnail' => $item->thumbnail,
                    'slug' => $item->slug,
                    'created_at' => $item->created_at,
                ];
            });

        return $this->successResponse('Feed potensi desa untuk kecamatan berhasil diambil.', $items);
    }



    private function generateSlug(string $name, ?int $ignoreId = null): string
    {
        $base = Str::slug($name);
        $slug = $base !== '' ? $base : 'potensi';
        $counter = 1;

        while ($this->slugExists($slug, $ignoreId)) {
            $slug = $base . '-' . $counter;
            $counter++;
        }

        return $slug;
    }

    private function slugExists(string $slug, ?int $ignoreId = null): bool
    {
        $query = Potency::query()->where('slug', $slug);

        if ($ignoreId !== null) {
            $query->where('id', '!=', $ignoreId);
        }

        return $query->exists();
    }

    private function resolvePublicRegionIds(Region $region)
    {
        if ($region->type !== 'kecamatan') {
            return [$region->id];
        }

        return Region::query()
            ->where('type', 'desa')
            ->pluck('id');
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
        $allowedSortBy = ['created_at', 'name'];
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
