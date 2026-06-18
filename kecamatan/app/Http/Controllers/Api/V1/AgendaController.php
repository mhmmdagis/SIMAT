<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Agenda;
use App\Models\Region;
use App\Support\TenantContext;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class AgendaController extends Controller
{
    public function publicIndex(Request $request, TenantContext $tenantContext): JsonResponse
    {
        $region = $tenantContext->region();

        if ($region === null) {
            return $this->regionNotFoundResponse();
        }

        $regionIds = $this->resolvePublicRegionIds($region);
        $requestedRegionId = (string) $request->query('region_id', '');

        $agendaQuery = Agenda::query()->whereIn('region_id', $regionIds)
            ->where('status', Agenda::STATUS_PUBLISH)
            ->where(function (Builder $q) {
                $q->whereNull('published_at')
                  ->orWhere('published_at', '<=', now());
            });
        
        if ($requestedRegionId !== '' && collect($regionIds)->contains($requestedRegionId)) {
            $agendaQuery->where('region_id', $requestedRegionId);
        }
        
        $this->applyCommonFilters($agendaQuery, $request, 'title');
        $this->applySorting($agendaQuery, $request);
        $agenda = $agendaQuery->paginate($this->resolvePerPage($request));

        return $this->paginatedResponse('Daftar agenda berhasil diambil.', $agenda);
    }

    public function publicShow(TenantContext $tenantContext, int $id): JsonResponse
    {
        $region = $tenantContext->region();

        if ($region === null) {
            return $this->regionNotFoundResponse();
        }

        $regionIds = $this->resolvePublicRegionIds($region);

        $agenda = Agenda::query()
            ->whereIn('region_id', $regionIds)
            ->where('status', Agenda::STATUS_PUBLISH)
            ->find($id);

        if ($agenda === null) {
            return $this->errorResponse('Agenda tidak ditemukan.', [], 404);
        }

        // Only allow public view when published_at is null or in the past
        if ($agenda->published_at !== null && $agenda->published_at > now()) {
            return $this->errorResponse('Agenda tidak ditemukan.', [], 404);
        }

        $agenda->increment('visitor');

        return $this->successResponse('Detail agenda berhasil diambil.', $agenda->fresh());
    }

    public function kecamatanIndex(Request $request): JsonResponse
    {
        $desaRegionIds = Region::query()
            ->where('type', 'desa')
            ->pluck('id');

        $agendaQuery = Agenda::query()->whereIn('region_id', $desaRegionIds);
        $requestedRegionId = (string) $request->query('region_id', '');
        
        if ($requestedRegionId !== '' && $desaRegionIds->contains($requestedRegionId)) {
            $agendaQuery->where('region_id', $requestedRegionId);
        }

        $this->applyCommonFilters($agendaQuery, $request, 'title');
        $this->applySorting($agendaQuery, $request);
        $agenda = $agendaQuery->paginate($this->resolvePerPage($request));

        return $this->paginatedResponse('Daftar agenda berhasil diambil.', $agenda);
    }

    public function kecamatanShow(int $id): JsonResponse
    {
        $desaRegionIds = Region::query()
            ->where('type', 'desa')
            ->pluck('id');

        $agenda = Agenda::query()
            ->whereIn('region_id', $desaRegionIds)
            ->find($id);

        if ($agenda === null) {
            return $this->errorResponse('Agenda tidak ditemukan.', [], 404);
        }

        $agenda->increment('visitor');

        return $this->successResponse('Detail agenda berhasil diambil.', $agenda->fresh());
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'region_id' => 'required|exists:regions,id',
            'title' => 'required|string|max:255',
            'description' => 'nullable|string',
            'category' => 'nullable|string|max:50',
            'location' => 'nullable|string|max:255',
            'thumbnail' => 'nullable|url',
            'start_date' => 'required|date_format:Y-m-d H:i:s',
            'end_date' => 'nullable|date_format:Y-m-d H:i:s',
            'status' => 'in:draft,publish',
            'published_at' => 'nullable|date_format:Y-m-d H:i:s',
        ]);

        $validated['user_id'] = auth()->id();
        $validated['slug'] = Str::slug($validated['title']);

        $agenda = Agenda::create($validated);

        return $this->successResponse('Agenda berhasil dibuat.', $agenda, 201);
    }

    public function update(Request $request, int $id): JsonResponse
    {
        $agenda = Agenda::find($id);

        if ($agenda === null) {
            return $this->errorResponse('Agenda tidak ditemukan.', [], 404);
        }

        $validated = $request->validate([
            'region_id' => 'sometimes|exists:regions,id',
            'title' => 'sometimes|string|max:255',
            'description' => 'nullable|string',
            'category' => 'nullable|string|max:50',
            'location' => 'nullable|string|max:255',
            'thumbnail' => 'nullable|url',
            'start_date' => 'sometimes|date_format:Y-m-d H:i:s',
            'end_date' => 'nullable|date_format:Y-m-d H:i:s',
            'status' => 'in:draft,publish',
            'published_at' => 'nullable|date_format:Y-m-d H:i:s',
        ]);

        if (isset($validated['title'])) {
            $validated['slug'] = Str::slug($validated['title']);
        }

        $agenda->update($validated);

        return $this->successResponse('Agenda berhasil diperbarui.', $agenda);
    }

    public function destroy(int $id): JsonResponse
    {
        $agenda = Agenda::find($id);

        if ($agenda === null) {
            return $this->errorResponse('Agenda tidak ditemukan.', [], 404);
        }

        $agenda->delete();

        return $this->successResponse('Agenda berhasil dihapus.');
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
            $query->whereDate('start_date', '>=', $startDate);
        }

        $endDate = $request->query('end_date');
        if (is_string($endDate) && $endDate !== '') {
            $query->whereDate('end_date', '<=', $endDate);
        }
    }

    private function applySorting(Builder $query, Request $request): void
    {
        $sortBy = (string) $request->query('sort_by', 'start_date');
        $allowedSortBy = ['start_date', 'title', 'visitor', 'created_at'];
        $sortBy = in_array($sortBy, $allowedSortBy, true) ? $sortBy : 'start_date';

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
