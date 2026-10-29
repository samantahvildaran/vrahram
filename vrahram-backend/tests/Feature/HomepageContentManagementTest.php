<?php

namespace Tests\Feature;

use App\Models\AccessRole;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Laravel\Sanctum\Sanctum;
use PHPUnit\Framework\Attributes\Test;
use Tests\TestCase;

class HomepageContentManagementTest extends TestCase
{
    use RefreshDatabase;

    private const TINY_PNG = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAusB9Y9Z8WQAAAAASUVORK5CYII=';

    #[Test]
    public function homepage_content_can_be_managed_and_only_active_slides_are_public(): void
    {
        Storage::fake('public');

        $this->getJson('/api/app/homepage')
            ->assertOk()
            ->assertJsonCount(0, 'data.slides');

        $this->asSuperAdmin();

        $active = $this->post('/api/admin/homepage-content/slides', [
            'image' => $this->image('active.png'),
            'link' => '/products',
            'status' => 'active',
            'sort_order' => 2,
        ])->assertCreated()->json('data');

        $inactive = $this->post('/api/admin/homepage-content/slides', [
            'image' => $this->image('inactive.png'),
            'status' => 'inactive',
            'sort_order' => 1,
        ])->assertCreated()->json('data');

        $this->getJson('/api/app/homepage')
            ->assertOk()
            ->assertJsonCount(1, 'data.slides')
            ->assertJsonPath('data.slides.0.id', $active['id']);

        $this->getJson('/api/admin/homepage-content')
            ->assertOk()
            ->assertJsonCount(2, 'data.slides')
            ->assertJsonPath('data.slides.0.id', $inactive['id']);

        $oldPath = $active['image_path'];
        $updated = $this->post('/api/admin/homepage-content/slides/'.$active['id'], [
            'image' => $this->image('replacement.png'),
            'link' => '/verify',
            'status' => 'inactive',
            'sort_order' => 0,
        ])->assertOk()->assertJsonPath('data.link', '/verify')->json('data');

        Storage::disk('public')->assertMissing($oldPath);
        Storage::disk('public')->assertExists($updated['image_path']);

        $this->deleteJson('/api/admin/homepage-content/slides/'.$active['id'])->assertNoContent();
        Storage::disk('public')->assertMissing($updated['image_path']);
    }

    private function asSuperAdmin(): void
    {
        $user = User::create(['mobile' => '09120000007', 'name' => 'Admin', 'password' => bcrypt('password')]);
        $role = AccessRole::create(['slug' => 'super_admin', 'name' => 'مدیر کل']);
        $user->roles()->attach($role);
        Sanctum::actingAs($user);
    }

    private function image(string $name): UploadedFile
    {
        return UploadedFile::fake()->createWithContent($name, base64_decode(self::TINY_PNG));
    }
}
