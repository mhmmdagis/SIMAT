<?php

namespace App\Http\Middleware;

use App\Models\Region;
use App\Support\TenantContext;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class ResolveRegionFromHost
{
    public function handle(Request $request, Closure $next): Response
    {
        $tenantContext = app(TenantContext::class);
        $tenantContext->setRegion(null);

        $subdomain = $this->extractSubdomain(strtolower($request->getHost()));
        $overrideSubdomain = $this->extractHeaderOverrideSubdomain($request);

        if ($overrideSubdomain !== null) {
            $subdomain = $overrideSubdomain;
        }

        $region = null;
        if ($subdomain !== null) {
            $region = Region::query()->where('subdomain', $subdomain)->first();
        }

        if ($region === null) {
            $region = Region::query()->where('type', 'kecamatan')->first();
        }

        $tenantContext->setRegion($region);

        return $next($request);
    }

    private function extractHeaderOverrideSubdomain(Request $request): ?string
    {
        if (!app()->environment('local') || !config('tenant.allow_header_override')) {
            return null;
        }

        $subdomain = strtolower(trim((string) $request->header('X-Tenant-Subdomain', '')));

        if ($subdomain === '') {
            return null;
        }

        return preg_match('/^[a-z0-9-]+$/', $subdomain) === 1 ? $subdomain : null;
    }

    private function extractSubdomain(string $host): ?string
    {
        if ($host === 'localhost' || filter_var($host, FILTER_VALIDATE_IP)) {
            return null;
        }

        $baseDomain = strtolower((string) config('tenant.base_domain', ''));

        if ($baseDomain !== '') {
            $suffix = '.' . $baseDomain;

            if (!str_ends_with($host, $suffix)) {
                return null;
            }

            $subdomain = substr($host, 0, -strlen($suffix));

            return $subdomain !== '' ? $subdomain : null;
        }

        $parts = explode('.', $host);

        return count($parts) >= 3 ? $parts[0] : null;
    }
}
