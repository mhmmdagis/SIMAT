<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureReadOnlyRequest
{
    public function handle(Request $request, Closure $next): Response
    {
        if (!$request->isMethodSafe() && !$request->isMethod('OPTIONS')) {
            return response()->json([
                'success' => false,
                'message' => 'Endpoint kecamatan bersifat read-only.',
                'errors' => [
                    'method' => ['Method tidak diizinkan untuk role ini.'],
                ],
            ], 405);
        }

        return $next($request);
    }
}
