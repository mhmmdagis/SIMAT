<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\News;
use App\Models\Region;
use App\Support\TenantContext;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class NewsController extends Controller
{
    public function publicIndex(Request $request, TenantContext $tenantContext): JsonResponse
    {
        $region = $tenantContext->region();

        if ($region === null) {
            return $this->regionNotFoundResponse();
        }

        $regionIds = $this->resolvePublicRegionIds($region);
        $requestedRegionId = (string) $request->query('region_id', '');

        $newsQuery = News::query()->whereIn('region_id', $regionIds)
            ->where('status', News::STATUS_PUBLISH)
            ->where(function (Builder $q) {
                $q->whereNull('published_at')
                  ->orWhere('published_at', '<=', now());
            });
        if ($requestedRegionId !== '' && collect($regionIds)->contains($requestedRegionId)) {
            $newsQuery->where('region_id', $requestedRegionId);
        }
        $this->applyCommonFilters($newsQuery, $request, 'title');
        $this->applySorting($newsQuery, $request);
        $news = $newsQuery->paginate($this->resolvePerPage($request));

        return $this->paginatedResponse('Daftar berita berhasil diambil.', $news);
    }

    public function publicShow(TenantContext $tenantContext, int $id): JsonResponse
    {
        $region = $tenantContext->region();

        if ($region === null) {
            return $this->regionNotFoundResponse();
        }

        $regionIds = $this->resolvePublicRegionIds($region);

        $news = News::query()
            ->whereIn('region_id', $regionIds)
            ->where('status', News::STATUS_PUBLISH)
            ->find($id);

        if ($news === null) {
            return $this->errorResponse('Berita tidak ditemukan.', [], 404);
        }

        // Only allow public view when published_at is null or in the past
        if ($news->published_at !== null && $news->published_at > now()) {
            return $this->errorResponse('Berita tidak ditemukan.', [], 404);
        }

        $news->increment('visitor');

        return $this->successResponse('Detail berita berhasil diambil.', $news->fresh());
    }

    public function kecamatanIndex(Request $request): JsonResponse
    {
        $desaRegionIds = Region::query()
            ->where('type', 'desa')
            ->pluck('id');

        $newsQuery = News::query()->whereIn('region_id', $desaRegionIds);
        $requestedRegionId = (string) $request->query('region_id', '');
        if ($requestedRegionId !== '' && $desaRegionIds->contains($requestedRegionId)) {
            $newsQuery->where('region_id', $requestedRegionId);
        }
        $this->applyCommonFilters($newsQuery, $request, 'title');
        $this->applySorting($newsQuery, $request);
        $news = $newsQuery->paginate($this->resolvePerPage($request));

        $news->getCollection()->transform(function (News $item) {
            $item->region = Region::query()
                ->select(['id', 'name', 'type'])
                ->find($item->region_id);
            return $item;
        });

        return $this->paginatedResponse('Daftar berita kecamatan berhasil diambil.', $news);
    }

    public function kecamatanStore(Request $request): JsonResponse
    {
        $desaRegionIds = Region::query()
            ->where('type', 'desa')
            ->pluck('id');

        $validated = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'category' => ['required', 'string', 'max:255'],
            'content' => ['required', 'string'],
            'thumbnail' => ['required', 'string', 'max:255'],
            'published_at' => ['nullable', 'date'],
            'region_id' => ['required', 'string', 'max:255'],
            'status' => ['required', 'string', 'in:' . News::STATUS_DRAFT . ',' . News::STATUS_PUBLISH],
        ]);

        if (!$desaRegionIds->contains($validated['region_id'])) {
            return $this->errorResponse('Wilayah yang dipilih tidak valid untuk kecamatan.', [], 422);
        }

        $news = News::query()->create([
            'user_id' => $request->user()->id,
            'region_id' => $validated['region_id'],
            'title' => $validated['title'],
            'category' => $validated['category'],
            'content' => $validated['content'],
            'thumbnail' => $validated['thumbnail'],
            'published_at' => $validated['published_at'] ?? null,
            'status' => $validated['status'],
            'slug' => $this->generateSlug($validated['title']),
        ]);

        $news->region = Region::query()->select(['id', 'name', 'type'])->find($news->region_id);

        return $this->successResponse('Berita kecamatan berhasil dibuat.', $news, 201);
    }

    public function kecamatanShow(int $id): JsonResponse
    {
        $desaRegionIds = Region::query()
            ->where('type', 'desa')
            ->pluck('id');

        $news = News::query()
            ->whereIn('region_id', $desaRegionIds)
            ->find($id);

        if ($news === null) {
            return $this->errorResponse('Berita tidak ditemukan.', [], 404);
        }

        $news->region = Region::query()
            ->select(['id', 'name', 'type'])
            ->find($news->region_id);

        return $this->successResponse('Detail berita kecamatan berhasil diambil.', $news);
    }

    public function kecamatanDestroy(int $id): JsonResponse
    {
        $desaRegionIds = Region::query()
            ->where('type', 'desa')
            ->pluck('id');

        $news = News::query()
            ->whereIn('region_id', $desaRegionIds)
            ->find($id);

        if ($news === null) {
            return $this->errorResponse('Berita tidak ditemukan.', [], 404);
        }

        $news->delete();

        return $this->successResponse('Berita berhasil dihapus.');
    }

    public function kecamatanUpdate(Request $request, int $id): JsonResponse
    {
        $desaRegionIds = Region::query()
            ->where('type', 'desa')
            ->pluck('id');

        $news = News::query()
            ->whereIn('region_id', $desaRegionIds)
            ->find($id);

        if ($news === null) {
            return $this->errorResponse('Berita tidak ditemukan.', [], 404);
        }

        $validated = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'category' => ['required', 'string', 'max:255'],
            'content' => ['required', 'string'],
            'thumbnail' => ['required', 'string', 'max:255'],
            'published_at' => ['nullable', 'date'],
            'region_id' => ['nullable', 'string', 'max:255'],
            'status' => ['required', 'string', 'in:' . News::STATUS_DRAFT . ',' . News::STATUS_PUBLISH],
        ]);

        if (!empty($validated['region_id']) && !$desaRegionIds->contains($validated['region_id'])) {
            return $this->errorResponse('Wilayah yang dipilih tidak valid untuk kecamatan.', [], 422);
        }

        $news->fill([
            'title' => $validated['title'],
            'category' => $validated['category'],
            'content' => $validated['content'],
            'thumbnail' => $validated['thumbnail'],
            'published_at' => $validated['published_at'] ?? null,
            'status' => $validated['status'],
            'slug' => $this->generateSlug($validated['title'], $news->id),
        ]);

        if (!empty($validated['region_id'])) {
            $news->region_id = $validated['region_id'];
        }

        $news->save();

        $news->region = Region::query()->select(['id', 'name', 'type'])->find($news->region_id);

        return $this->successResponse('Berita kecamatan berhasil diperbarui.', $news);
    }

    public function kecamatanSummary(Request $request): JsonResponse
    {
        $summaryQuery = News::query()
            ->selectRaw('region_id, count(*) as total_news')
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
                    'total_news' => (int) $row->total_news,
                ];
            });

        return $this->successResponse('Rekap berita kecamatan berhasil diambil.', $summary);
    }

    public function kecamatanStats(Request $request): JsonResponse
    {
        $desaRegionIds = Region::query()
            ->where('type', 'desa')
            ->pluck('id');

        $query = News::query()->whereIn('region_id', $desaRegionIds);

        $regionId = $request->query('region_id');
        if (is_string($regionId) && $regionId !== '') {
            $query->where('region_id', $regionId);
        }

        $totalNews = $query->count();
        $totalVisitors = (int) $query->sum('visitor');

        $topNews = News::query()
            ->whereIn('region_id', $desaRegionIds)
            ->orderBy('visitor', 'desc')
            ->limit(5)
            ->get(['id', 'title', 'visitor', 'region_id']);

        $topNews->transform(function ($item) {
            $region = Region::query()->select(['id', 'name'])->find($item->region_id);
            return [
                'id' => $item->id,
                'title' => $item->title,
                'visitor' => $item->visitor,
                'region_name' => $region?->name,
            ];
        });

        return $this->successResponse('Statistik berita kecamatan berhasil diambil.', [
            'total_news' => $totalNews,
            'total_visitors' => $totalVisitors,
            'top_news' => $topNews,
        ]);
    }

    public function kecamatanFeed(Request $request): JsonResponse
    {
        $desaRegionIds = Region::query()
            ->where('type', 'desa')
            ->pluck('id');

        $feedQuery = News::query()->whereIn('region_id', $desaRegionIds);
        $this->applyCommonFilters($feedQuery, $request, 'title');
        $this->applySorting($feedQuery, $request);

        $regionId = $request->query('region_id');
        if (is_string($regionId) && $regionId !== '') {
            $feedQuery->where('region_id', $regionId);
        }

        $items = $feedQuery
            ->limit($this->resolveFeedLimit($request))
            ->get()
            ->map(function (News $item) {
                $region = Region::query()
                    ->select(['id', 'name', 'type'])
                    ->find($item->region_id);

                return [
                    'id' => $item->id,
                    'region_id' => $item->region_id,
                    'region_name' => $region?->name,
                    'title' => $item->title,
                    'content' => $item->content,
                    'thumbnail' => $item->thumbnail,
                    'slug' => $item->slug,
                    'visitor' => $item->visitor,
                    'created_at' => $item->created_at,
                ];
            });

        return $this->successResponse('Feed berita desa untuk kecamatan berhasil diambil.', $items);
    }

    private function generateSlug(string $title, ?int $ignoreId = null): string
    {
        $base = Str::slug($title);
        $slug = $base !== '' ? $base : 'berita';
        $counter = 1;

        while ($this->slugExists($slug, $ignoreId)) {
            $slug = $base . '-' . $counter;
            $counter++;
        }

        return $slug;
    }

    private function slugExists(string $slug, ?int $ignoreId = null): bool
    {
        $query = News::query()->where('slug', $slug);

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
        $allowedSortBy = ['created_at', 'title', 'visitor'];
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

    public function uploadNewsImage(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'image' => ['required', 'image', 'mimes:jpeg,png,jpg,gif,webp', 'max:5120'],
        ]);

        $file = $validated['image'];
        $fileName = time() . '_' . Str::random(8) . '.' . $file->getClientOriginalExtension();
        $filePath = $file->storeAs('news', $fileName, 'public');

        $imageUrl = asset('storage/' . $filePath);

        return $this->successResponse('Gambar berhasil diunggah.', ['path' => $imageUrl], 201);
    }
}
