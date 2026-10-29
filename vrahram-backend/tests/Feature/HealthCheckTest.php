<?php

namespace Tests\Feature;

use PHPUnit\Framework\Attributes\Test;
use Tests\TestCase;

class HealthCheckTest extends TestCase
{
    #[Test]
    public function the_health_endpoint_is_available(): void
    {
        $this->get('/up')->assertOk();
    }

    #[Test]
    public function api_not_found_errors_are_returned_in_persian_json(): void
    {
        $this->getJson('/api/v1/app/products')
            ->assertNotFound()
            ->assertJsonPath('message', 'آدرس درخواست‌شده یافت نشد.');
    }

    #[Test]
    public function customer_product_api_is_available_on_the_vrahram_api_prefix(): void
    {
        $this->getJson('/api/app/products')->assertOk()->assertJsonStructure(['data']);
    }
}
