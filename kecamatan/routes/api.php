<?php

use App\Http\Controllers\Api\V1\AuthController;
use App\Http\Controllers\Api\V1\InfrastructureController;
use App\Http\Controllers\Api\V1\NewsController;
use App\Http\Controllers\Api\V1\AgendaController;
use App\Http\Controllers\Api\V1\PotencyController;
use App\Http\Controllers\Api\V1\PublicProfileController;
use App\Http\Controllers\Api\V1\KecamatanProfileController;
use App\Http\Controllers\Api\V1\PublicServiceController;
use App\Http\Controllers\Api\V1\LeaderProfileController;
use App\Http\Controllers\Api\V1\GovernmentStructureController;
use App\Http\Controllers\Api\V1\OrganizationMemberController;
use App\Http\Controllers\Api\V1\BoundaryController;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
|
| Here is where you can register API routes for your application. These
| routes are loaded by the RouteServiceProvider and all of them will
| be assigned to the "api" middleware group. Make something great!
|
*/

Route::prefix('v1')->middleware('tenant.region')->group(function () {
    Route::prefix('auth')->group(function () {
        Route::post('/login', [AuthController::class, 'login']);
        Route::middleware('auth:sanctum')->group(function () {
            Route::get('/me', [AuthController::class, 'me']);
            Route::post('/logout', [AuthController::class, 'logout']);
        });
    });

    Route::prefix('public')->group(function () {
        Route::get('/profile', [PublicProfileController::class, 'show']);
        Route::get('/regions', [KecamatanProfileController::class, 'regions']);
        Route::get('/news', [NewsController::class, 'publicIndex']);
        Route::get('/news/{id}', [NewsController::class, 'publicShow']);
        Route::get('/agenda', [AgendaController::class, 'publicIndex']);
        Route::get('/agenda/{id}', [AgendaController::class, 'publicShow']);
        Route::get('/potencies', [PotencyController::class, 'publicIndex']);
        Route::get('/potencies/{id}', [PotencyController::class, 'publicShow']);
        Route::get('/infrastructures', [InfrastructureController::class, 'publicIndex']);
        Route::get('/infrastructures/{id}', [InfrastructureController::class, 'publicShow']);
        Route::get('/statistik', [\App\Http\Controllers\Api\V1\StatistikController::class, 'get']);
        Route::get('/services', [PublicServiceController::class, 'publicIndex']);
        Route::get('/services/{id}', [PublicServiceController::class, 'publicShow']);

        // Sambutan Pimpinan
        Route::get('/leader-profile', [LeaderProfileController::class, 'publicShow']);

        // Struktur Pemerintahan
        Route::get('/government-structures', [GovernmentStructureController::class, 'publicIndex']);

        // Lembaga
        Route::get('/organization-members', [OrganizationMemberController::class, 'publicIndex']);

        // Batas Wilayah
        Route::get('/boundary', [BoundaryController::class, 'publicShow']);
    });

    // Admin statistik API — hanya super_admin_kecamatan
    Route::prefix('statistik')->middleware(['tenant.region'])->group(function () {
        Route::get('/custom', [\App\Http\Controllers\Api\V1\StatistikController::class, 'get'])->middleware('admin.statistik');
        Route::post('/custom', [\App\Http\Controllers\Api\V1\StatistikController::class, 'store'])->middleware('admin.statistik');
        Route::delete('/custom', [\App\Http\Controllers\Api\V1\StatistikController::class, 'destroy'])->middleware('admin.statistik');

        Route::middleware(['auth:sanctum', 'role:super_admin_kecamatan'])->group(function () {
            Route::get('/custom/auth', [\App\Http\Controllers\Api\V1\StatistikController::class, 'get']);
            Route::post('/custom/auth', [\App\Http\Controllers\Api\V1\StatistikController::class, 'store']);
            Route::delete('/custom/auth', [\App\Http\Controllers\Api\V1\StatistikController::class, 'destroy']);
        });
    });

    Route::prefix('kecamatan')
        ->middleware(['auth:sanctum', 'role:super_admin_kecamatan'])
        ->group(function () {
            // Rute Read-only
            Route::middleware('readonly')->group(function () {
                Route::get('/rekap/news', [NewsController::class, 'kecamatanSummary']);
                Route::get('/rekap/potencies', [PotencyController::class, 'kecamatanSummary']);
                Route::get('/rekap/infrastructures', [InfrastructureController::class, 'kecamatanSummary']);
                Route::get('/rekap/infrastructure-conditions', [InfrastructureController::class, 'conditionsSummary']);
                Route::get('/rekap/system-activity', [KecamatanProfileController::class, 'systemActivity']);
                Route::get('/feed/news', [NewsController::class, 'kecamatanFeed']);
                Route::get('/feed/potencies', [PotencyController::class, 'kecamatanFeed']);
                Route::get('/feed/infrastructures', [InfrastructureController::class, 'kecamatanFeed']);
            });

            // Rute Wilayah Desa
            Route::get('/regions', [KecamatanProfileController::class, 'regions']);

            // Rute CRUD Konten Kecamatan
            Route::get('/news', [NewsController::class, 'kecamatanIndex']);
            Route::post('/news', [NewsController::class, 'kecamatanStore']);
            Route::post('/news/upload-image', [NewsController::class, 'uploadNewsImage']);
            Route::get('/news/stats', [NewsController::class, 'kecamatanStats']);
            Route::get('/news/{id}', [NewsController::class, 'kecamatanShow']);
            Route::put('/news/{id}', [NewsController::class, 'kecamatanUpdate']);
            Route::delete('/news/{id}', [NewsController::class, 'kecamatanDestroy']);

            Route::get('/agenda', [AgendaController::class, 'kecamatanIndex']);
            Route::post('/agenda', [AgendaController::class, 'store']);
            Route::get('/agenda/{id}', [AgendaController::class, 'kecamatanShow']);
            Route::put('/agenda/{id}', [AgendaController::class, 'update']);
            Route::delete('/agenda/{id}', [AgendaController::class, 'destroy']);

            Route::get('/potencies', [PotencyController::class, 'kecamatanIndex']);
            Route::get('/potencies/{id}', [PotencyController::class, 'kecamatanShow']);
            Route::put('/potencies/{id}', [PotencyController::class, 'kecamatanUpdate']);
            Route::delete('/potencies/{id}', [PotencyController::class, 'kecamatanDestroy']);

            Route::get('/infrastructures', [InfrastructureController::class, 'kecamatanIndex']);
            Route::post('/infrastructures', [InfrastructureController::class, 'kecamatanStore']);
            Route::get('/infrastructures/{id}', [InfrastructureController::class, 'kecamatanShow']);
            Route::put('/infrastructures/{id}', [InfrastructureController::class, 'kecamatanUpdate']);
            Route::delete('/infrastructures/{id}', [InfrastructureController::class, 'kecamatanDestroy']);

            // Rute CRUD Profil Kecamatan
            Route::get('/profile', [KecamatanProfileController::class, 'show']);
            Route::put('/profile', [KecamatanProfileController::class, 'update']);
            Route::put('/user/settings', [AuthController::class, 'updateSettings']);

            Route::get('/services', [PublicServiceController::class, 'kecamatanIndex']);
            Route::post('/services/upload-pdf', [PublicServiceController::class, 'uploadPdf']);
            Route::post('/services', [PublicServiceController::class, 'kecamatanStore']);
            Route::put('/services/{id}', [PublicServiceController::class, 'kecamatanUpdate']);
            Route::delete('/services/{id}', [PublicServiceController::class, 'kecamatanDestroy']);

            // Point 2: Sambutan Pimpinan
            Route::get('/leader-profiles', [LeaderProfileController::class, 'kecamatanIndex']);
            Route::post('/leader-profiles', [LeaderProfileController::class, 'kecamatanUpsert']);
            Route::post('/leader-profiles/upload-photo', [LeaderProfileController::class, 'uploadPhoto']);

            // Point 3: Struktur Pemerintahan
            Route::get('/government-structures', [GovernmentStructureController::class, 'kecamatanIndex']);
            Route::post('/government-structures/upload-photo', [GovernmentStructureController::class, 'uploadPhoto']);
            Route::post('/government-structures', [GovernmentStructureController::class, 'kecamatanStore']);
            Route::put('/government-structures/{id}', [GovernmentStructureController::class, 'kecamatanUpdate']);
            Route::delete('/government-structures/{id}', [GovernmentStructureController::class, 'kecamatanDestroy']);

            // Point 4: Lembaga
            Route::get('/organization-members', [OrganizationMemberController::class, 'kecamatanIndex']);
            Route::post('/organization-members', [OrganizationMemberController::class, 'kecamatanStore']);
            Route::put('/organization-members/{id}', [OrganizationMemberController::class, 'kecamatanUpdate']);
            Route::delete('/organization-members/{id}', [OrganizationMemberController::class, 'kecamatanDestroy']);

            // Point 5: Batas Wilayah
            Route::get('/boundaries', [BoundaryController::class, 'kecamatanIndex']);
            Route::post('/boundaries', [BoundaryController::class, 'kecamatanUpsert']);
        });
});
