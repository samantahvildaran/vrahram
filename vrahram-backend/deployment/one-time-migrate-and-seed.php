<?php

declare(strict_types=1);

use Illuminate\Contracts\Console\Kernel;
use Illuminate\Support\Facades\DB;

$root = dirname(__DIR__);
$statusPath = $root . '/storage/logs/deployment-status.txt';
$writeStatus = static function (string $message) use ($statusPath): void {
    $line = '[' . date('c') . '] ' . $message . PHP_EOL;
    file_put_contents($statusPath, $line, FILE_APPEND | LOCK_EX);
    fwrite(STDOUT, $line);
};

try {
    $writeStatus('Deployment job started.');

    if (!is_file($root . '/.env')) {
        throw new RuntimeException('Missing .env. Rename .env.production.example to .env and configure the database.');
    }

    require $root . '/vendor/autoload.php';
    $app = require $root . '/bootstrap/app.php';
    $app->make(Kernel::class)->bootstrap();

    DB::connection()->getPdo();
    $writeStatus('Database connection: OK.');

    $lockPath = $root . '/bootstrap/cache/vrahram-deployment-complete.lock';
    if (is_file($lockPath)) {
        $writeStatus('Deployment already completed; remove the Cron Job.');
        exit(0);
    }

    $kernel = $app->make(Kernel::class);
    foreach ([
        ['migrate', ['--force' => true, '--no-interaction' => true]],
        ['db:seed', ['--force' => true, '--no-interaction' => true]],
        ['config:cache', []],
        ['route:cache', []],
    ] as [$command, $parameters]) {
        $writeStatus("Running artisan {$command}.");
        $code = $kernel->call($command, $parameters);
        $output = trim($kernel->output());
        if ($output !== '') {
            $writeStatus($output);
        }
        if ($code !== 0) {
            throw new RuntimeException("Artisan {$command} failed with exit code {$code}.");
        }
    }

    file_put_contents($lockPath, 'Completed at ' . now()->toIso8601String() . PHP_EOL, LOCK_EX);
    $writeStatus(sprintf('SUCCESS: users=%d, roles=%d, permissions=%d. Remove the Cron Job now.', DB::table('users')->count(), DB::table('access_roles')->count(), DB::table('access_permissions')->count()));
} catch (Throwable $exception) {
    $writeStatus('FAILED: ' . $exception->getMessage());
    exit(1);
}
