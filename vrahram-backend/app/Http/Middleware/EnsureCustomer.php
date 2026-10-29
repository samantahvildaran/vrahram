<?php
namespace App\Http\Middleware;use App\Models\VrahramCustomer;use Closure;use Illuminate\Http\Request;use Symfony\Component\HttpFoundation\Response;
class EnsureCustomer{public function handle(Request $request,Closure $next):Response{abort_unless($request->user() instanceof VrahramCustomer,403,'این مسیر فقط برای مشتریان است.');return $next($request);}}
