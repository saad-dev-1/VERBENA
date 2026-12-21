<?php

namespace App\Jobs;

use App\Mail\ContentReadyMail;
use App\Models\ContentPiece;
use App\Models\ContentRequest;
use App\Services\AIContentService;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;

class GenerateContentJob implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    public int $timeout = 300;

    // Try 5 times with exponential backoff
    public int $tries = 5;

    // Wait 60s → 3min → 10min → 30min between retries
    public array $backoff = [60, 180, 600, 1800];

    public function __construct(
        public ContentRequest $contentRequest,
        public array $requestData
    ) {}

    public function handle(AIContentService $ai): void
    {
        try {
            /** @var \App\Models\Client|null $client */
            $client = $this->contentRequest->client;

            if (!$client) {
                $this->contentRequest->update([
                    'status' => 'failed',
                    'error_message' => 'Client not found.',
                ]);
                return;
            }

            $generated = $ai->generate($client, $this->requestData);

            $contentPiece = ContentPiece::create([
                'client_id' => $client->id,
                'type' => $this->requestData['type'],
                'title' => $generated['title'],
                'body' => $generated['body'],
                'word_count' => $generated['word_count'],
                'status' => 'review',
                'ai_model' => $generated['ai_model'],
            ]);

            $this->contentRequest->update([
                'status' => 'completed',
                'content_piece_id' => $contentPiece->id,
                'error_message' => null,
            ]);

            // Send email notification — only if user enabled it
            try {
                $user = $client->user;
                if ($user && $user->email && $user->wantsNotification('new_content_ready')) {
                    Mail::to($user->email)->send(new ContentReadyMail($contentPiece));
                    Log::info('Content ready email sent', ['user_id' => $user->id]);
                } else {
                    Log::info('Content ready email skipped (user preference disabled or no email)');
                }
            } catch (\Exception $e) {
                Log::warning('Email notification failed', ['error' => $e->getMessage()]);
            }

            Log::info('Content generation completed', [
                'request_id' => $this->contentRequest->id,
                'content_piece_id' => $contentPiece->id,
            ]);
        } catch (\Exception $e) {
            Log::error('Content generation job failed', [
                'request_id' => $this->contentRequest->id,
                'attempt' => $this->attempts(),
                'error' => $e->getMessage(),
            ]);

            // The details are in the log; the client sees a plain note.
            $this->contentRequest->update([
                'status' => 'in_progress',
                'error_message' => 'The AI is busy right now. We will try again in a few minutes.',
            ]);

            // Re-throw so Laravel queues retry it
            throw $e;
        }
    }

    /**
     * Called when all retries are exhausted.
     */
    public function failed(\Throwable $exception): void
    {
        Log::error('GenerateContentJob permanently failed', [
            'request_id' => $this->contentRequest->id,
            'error' => $exception->getMessage(),
        ]);

        $this->contentRequest->update([
            'status' => 'failed',
            'error_message' => 'Our AI is temporarily unavailable. Please try again in a few minutes.',
        ]);
    }
}