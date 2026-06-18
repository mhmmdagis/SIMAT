<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Region;
use App\Models\News;
use App\Models\Potency;
use App\Models\Infrastructure;
use App\Models\Agenda;
use App\Models\PublicService;
use App\Support\TenantContext;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Carbon\Carbon;

class KecamatanProfileController extends Controller
{
    /**
     * Ambil data profil wilayah kecamatan saat ini.
     */
    public function show(TenantContext $tenantContext): JsonResponse
    {
        $region = $tenantContext->region();

        if ($region === null) {
            return $this->errorResponse('Region tidak ditemukan untuk host ini.', [], 404);
        }

        return $this->successResponse('Profil kecamatan berhasil diambil.', $region);
    }

    /**
     * Perbarui data profil wilayah kecamatan saat ini.
     */
    public function update(Request $request, TenantContext $tenantContext): JsonResponse
    {
        $region = $tenantContext->region();

        if ($region === null) {
            return $this->errorResponse('Region tidak ditemukan untuk host ini.', [], 404);
        }

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'history' => ['nullable', 'string'],
            'address' => ['nullable', 'string'],
            'email' => ['nullable', 'email', 'max:255', Rule::unique('regions', 'email')->ignore($region->id)],
            'telephone' => ['nullable', 'string', 'max:255'],
            'instagram' => ['nullable', 'string', 'max:255'],
            'facebook' => ['nullable', 'string', 'max:255'],
            'land_area' => ['nullable', 'string', 'max:255'],
            'bps_code' => ['nullable', 'string', 'max:255', Rule::unique('regions', 'bps_code')->ignore($region->id)],
            'organizational_structure' => ['nullable', 'string', 'max:255'],
        ]);

        $region->update($validated);

        return $this->successResponse('Profil kecamatan berhasil diperbarui.', $region->fresh());
    }

    /**
     * Ambil daftar region yang bertipe 'desa'.
     */
    public function regions(): JsonResponse
    {
        $regions = Region::query()
            ->where('type', 'desa')
            ->orderBy('name')
            ->get(['id', 'name', 'subdomain']);

        return $this->successResponse('Daftar wilayah desa berhasil diambil.', $regions);
    }

    /**
     * Ambil data statistik aktivitas input data kecamatan selama seminggu terakhir (Senin - Minggu).
     */
    public function systemActivity(Request $request): JsonResponse
    {
        $daysOfWeekMap = [
            1 => 'SEN',
            2 => 'SEL',
            3 => 'RAB',
            4 => 'KAM',
            5 => 'JUM',
            6 => 'SAB',
            0 => 'MIN'
        ];

        $range = $request->query('range', '7_days');

        $dates = [];
        if ($range === 'this_week') {
            $start = Carbon::now()->startOfWeek(Carbon::MONDAY);
            for ($i = 0; $i < 7; $i++) {
                $dates[] = $start->copy()->addDays($i);
            }
        } elseif ($range === 'last_week') {
            $start = Carbon::now()->subWeek()->startOfWeek(Carbon::MONDAY);
            for ($i = 0; $i < 7; $i++) {
                $dates[] = $start->copy()->addDays($i);
            }
        } else { // default '7_days'
            $start = Carbon::now()->subDays(6);
            for ($i = 0; $i < 7; $i++) {
                $dates[] = $start->copy()->addDays($i);
            }
        }
        
        $activity = [];
        foreach ($dates as $date) {
            $dateStr = $date->toDateString();
            
            $newsCount = News::whereDate('created_at', $dateStr)->count();
            $potencyCount = Potency::whereDate('created_at', $dateStr)->count();
            $infraCount = Infrastructure::whereDate('created_at', $dateStr)->count();
            $agendaCount = Agenda::whereDate('created_at', $dateStr)->count();
            $serviceCount = PublicService::whereDate('created_at', $dateStr)->count();
            
            $total = $newsCount + $potencyCount + $infraCount + $agendaCount + $serviceCount;
            
            $activity[] = [
                'date' => $dateStr,
                'formatted_date' => $date->format('d/m'),
                'label' => $daysOfWeekMap[$date->dayOfWeek],
                'count' => $total,
            ];
        }

        return $this->successResponse('Statistik aktivitas sistem berhasil diambil.', $activity);
    }
}
