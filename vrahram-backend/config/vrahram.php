<?php

return [
    /*
     * Local installations are immediately usable without a queue worker.  A
     * production installation keeps the bounded, database-backed job flow.
     */
    'batch_generation_async' => env(
        'VRAHRAM_BATCH_GENERATION_ASYNC',
        env('APP_ENV', 'production') !== 'local'
    ),
];
