<?php

namespace Tests\Unit;

use PHPUnit\Framework\Attributes\Test;
use PHPUnit\Framework\TestCase;

class SanityTest extends TestCase
{
    #[Test]
    public function true_is_true(): void
    {
        self::assertTrue(true);
    }
}
