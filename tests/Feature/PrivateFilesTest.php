<?php

namespace Tests\Feature;

use App\Models\Invoice;
use App\Models\PaymentSubmission;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\Concerns\CreatesClients;
use Tests\TestCase;

class PrivateFilesTest extends TestCase
{
    use CreatesClients, RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        Storage::fake('local');
        Storage::fake('public');
    }

    private function submitProof(): array
    {
        [$user, $client] = $this->clientOnPlan();
        $invoice = Invoice::create([
            'client_id' => $client->id, 'invoice_number' => 'INV-T-'.$client->id, 'amount' => 400,
            'status' => 'unpaid', 'issued_at' => now(),
        ]);

        $this->actingAs($user)->post('/billing/payment-submissions', [
            'invoice_id' => $invoice->id,
            'method' => 'bank_transfer',
            'proof' => UploadedFile::fake()->image('receipt.png'),
        ])->assertSessionHasNoErrors();

        return [$user, PaymentSubmission::where('client_id', $client->id)->sole()];
    }

    public function test_payment_proofs_are_private_and_checked(): void
    {
        [$owner, $submission] = $this->submitProof();
        [$stranger] = $this->clientOnPlan();

        Storage::disk('local')->assertExists($submission->proof_path);
        Storage::disk('public')->assertMissing($submission->proof_path);

        $this->actingAs($owner)->get("/files/payment-proofs/{$submission->id}")->assertOk();
        $this->actingAs($this->admin())->get("/files/payment-proofs/{$submission->id}")->assertOk();
        $this->actingAs($stranger)->get("/files/payment-proofs/{$submission->id}")->assertNotFound();
    }

    public function test_svg_logos_are_refused(): void
    {
        [$user] = $this->clientOnPlan();
        $svg = UploadedFile::fake()->createWithContent('logo.svg', '<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>');

        $this->actingAs($user)->post('/settings/logo', ['logo' => $svg])->assertSessionHasErrors('logo');
    }

    public function test_style_guides_are_private(): void
    {
        [$user, $client] = $this->clientOnPlan();
        [$stranger] = $this->clientOnPlan();

        $this->actingAs($user)->post('/settings/style-guide', [
            'style_guide' => UploadedFile::fake()->createWithContent('guide.txt', 'Always say "folks".'),
        ])->assertSessionHasNoErrors();

        $path = $client->fresh()->style_guide_path;
        Storage::disk('local')->assertExists($path);

        $this->actingAs($user)->get('/files/style-guide')->assertOk();
        $this->actingAs($stranger)->get("/files/style-guide/{$client->id}")->assertNotFound();
    }

    public function test_uploads_can_be_switched_off_for_the_demo(): void
    {
        config(['verbena.uploads_enabled' => false]);
        [$user] = $this->clientOnPlan();

        $this->actingAs($user)->post('/settings/style-guide', [
            'style_guide' => UploadedFile::fake()->createWithContent('guide.txt', 'x'),
        ])->assertSessionHasErrors('style_guide');
    }

    public function test_the_database_store_keeps_files_where_there_is_no_disk(): void
    {
        config(['verbena.file_store' => 'database']);
        [$user, $client] = $this->clientOnPlan();
        [$stranger] = $this->clientOnPlan();

        $this->actingAs($user)->post('/settings/style-guide', [
            'style_guide' => UploadedFile::fake()->createWithContent('guide.txt', 'Always say "folks".'),
        ])->assertSessionHasNoErrors();

        $path = $client->fresh()->style_guide_path;
        Storage::disk('local')->assertMissing($path);
        $this->assertDatabaseHas('stored_files', ['path' => $path]);
        $this->assertSame('Always say "folks".', \App\Support\PrivateFiles::get($path));

        $this->actingAs($user)->get('/files/style-guide')->assertOk();
        $this->actingAs($stranger)->get("/files/style-guide/{$client->id}")->assertNotFound();
    }

    public function test_logos_are_served_through_a_checked_route(): void
    {
        config(['verbena.file_store' => 'database']);
        [$user, $client] = $this->clientOnPlan();
        [$stranger] = $this->clientOnPlan();

        $this->actingAs($user)->post('/settings/logo', [
            'logo' => UploadedFile::fake()->image('logo.png', 64, 64),
        ])->assertSessionHasNoErrors();

        $path = $client->fresh()->logo_path;
        $this->assertDatabaseHas('stored_files', ['path' => $path]);

        $this->actingAs($user)->get('/files/logo')->assertOk()->assertHeader('X-Content-Type-Options', 'nosniff');
        $this->actingAs($stranger)->get("/files/logo/{$client->id}")->assertNotFound();

        $this->actingAs($user)->delete('/settings/logo');
        $this->assertDatabaseMissing('stored_files', ['path' => $path]);
    }
}
