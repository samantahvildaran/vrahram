<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/** Separates the panel's system and agency trust boundaries. */
class EnsurePanelContext
{
    public function handle(Request $request, Closure $next, string $context): Response
    {
        $user = $request->user();

        if (!$user) {
            return response()->json(['message' => 'برای انجام این عملیات وارد حساب کاربری شوید.'], 401);
        }

        $allowed = match ($context) {
            'admin' => $user->isSuperAdmin() || $user->hasRole('admin') || $user->hasRole('support'),
            'agency' => $user->hasRole('agency') && !$user->isSuperAdmin() && (bool) $user->agency_id,
            default => false,
        };

        if (!$allowed) {
            return response()->json(['message' => 'این مسیر در حوزه دسترسی شما نیست.'], 403);
        }

        return $next($request);
    }
}
