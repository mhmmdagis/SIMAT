<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;

class CheckAdminToken
{
    public function handle(Request $request, Closure $next)
    {
        $token = $request->header('x-admin-token') ?? $request->input('admin_token');
        $expected = env('ADMIN_STATISTIK_TOKEN');

        if (!$expected || !$token || !hash_equals($expected, $token)) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        return $next($request);
    }
}
