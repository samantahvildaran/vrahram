<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use PHPUnit\Framework\Attributes\Test;
use Tests\TestCase;

class PasswordResetFlowTest extends TestCase
{
    use RefreshDatabase;

    #[Test]
    public function reset_code_has_a_persistent_three_minute_resend_cooldown(): void
    {
        config(['services.melipayamak.test_mode' => true]);
        User::create([
            'mobile' => '09121112222',
            'name' => 'کاربر تست',
            'password' => Hash::make('old-password'),
        ]);

        $first = $this->postJson('/api/login/forgot-password', ['mobile' => '09121112222'])
            ->assertOk()
            ->assertJsonPath('data.retry_after', 180)
            ->assertJsonStructure(['data' => ['test_code', 'resend_at', 'server_time']]);

        $this->postJson('/api/login/forgot-password', ['mobile' => '09121112222'])
            ->assertStatus(429)
            ->assertJsonPath('data.retry_after', 180);

        $code = $first->json('data.test_code');
        $token = $this->postJson('/api/login/verify-reset-otp', [
            'mobile' => '09121112222',
            'otp' => $code,
        ])->assertOk()->json('data.reset_token');

        $this->postJson('/api/login/reset-password', [
            'mobile' => '09121112222',
            'reset_token' => $token,
            'password' => 'new-password',
            'password_confirmation' => 'new-password',
        ])->assertOk();

        $this->assertTrue(Hash::check('new-password', User::firstOrFail()->password));
    }
}
