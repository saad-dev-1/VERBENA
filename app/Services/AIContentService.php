<?php

namespace App\Services;

use App\Models\Client;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class AIContentService
{
    protected string $apiKey;
    protected string $model;
    protected string $baseUrl = 'https://generativelanguage.googleapis.com/v1beta';

    public function __construct()
    {
        $this->apiKey = config('services.gemini.key');
        $this->model = config('services.gemini.model', 'gemini-3.8-flash');
    }

    public function generate(Client $client, array $request): array
    {
        $prompt = $this->buildPrompt($client, $request);

                $models = [
            'gemini-3.8-flash',
            'gemini-3.5-flash',
            'gemini-3.8-flash-lite',
        ];
        $lastError = null;
        $attempt = 0;

        foreach (array_unique($models) as $model) {
            for ($retry = 0; $retry < 2; $retry++) {
                $attempt++;

                try {
                                       if ($retry > 0) {
                        sleep($retry);
                    }

                    Log::info("Attempt #{$attempt}: Gemini {$model} (retry {$retry})");

                    $response = Http::timeout(120)->post(
                        "{$this->baseUrl}/models/{$model}:generateContent?key={$this->apiKey}",
                        [
                            'system_instruction' => [
                                'parts' => [['text' => $this->systemPrompt()]],
                            ],
                            'contents' => [
                                ['parts' => [['text' => $prompt]]],
                            ],
                            'generationConfig' => [
                                'temperature' => 0.7,
                                'maxOutputTokens' => 8000,
                            ],
                        ]
                    );

                                        if ($response->status() === 429) {
                        Log::warning("Rate limit on {$model}, waiting 3s");
                        sleep(3);
                        $lastError = 'Rate limited';
                        continue;
                    }

                    if (in_array($response->status(), [503, 500, 502, 504])) {
                        Log::warning("Server error {$response->status()} on {$model}");
                        $lastError = "Server unavailable ({$response->status()})";
                        continue;
                    }

                    if ($response->status() === 404) {
                        Log::warning("Model {$model} not found, skipping");
                        $lastError = "Model not found";
                        break;
                    }

                    if (!$response->successful()) {
                        $lastError = $response->body();
                        Log::error('Gemini API error', [
                            'model' => $model,
                            'status' => $response->status(),
                            'body' => substr($response->body(), 0, 500),
                        ]);
                        continue;
                    }

                    $data = $response->json();
                    $content = $data['candidates'][0]['content']['parts'][0]['text'] ?? '';
                    $tokensUsed = $data['usageMetadata']['totalTokenCount'] ?? 0;

                    if (empty($content)) {
                        $lastError = 'Empty content';
                        continue;
                    }

                    $title = $request['title'];
                    $body = $content;

                    if (preg_match('/^#\s+(.+)$/m', $content, $matches)) {
                        $title = trim($matches[1]);
                        $body = preg_replace('/^#\s+.+\n+/', '', $content, 1);
                    }

                    Log::info("✅ Success with {$model} on attempt #{$attempt}");

                    return [
                        'title' => $title,
                        'body' => trim($body),
                        'word_count' => str_word_count(strip_tags($body)),
                        'ai_model' => $model,
                        'tokens_used' => $tokensUsed,
                    ];
                } catch (\Exception $e) {
                    Log::warning("Exception on {$model}: {$e->getMessage()}");
                    $lastError = $e->getMessage();
                    continue;
                }
            }
        }

        throw new \Exception(
            'All AI models are currently overloaded. Please try again in a few minutes. Details: ' . $lastError
        );
    }

    protected function systemPrompt(): string
    {
        return <<<PROMPT
You are a professional content writer for Verbena, an AI-native content studio.

Your job:
- Write high-quality, engaging content that ranks on Google and converts readers
- Match the client's brand voice, tone, and target keywords
- Structure content with clear headings (## for sections)
- Use short paragraphs (2-3 sentences max)
- Include actionable insights, not fluff
- Never use these AI clichés: "delve", "in today's fast-paced world", "unlock the power", "game-changer", "revolutionary"

Formatting rules:
- Start with a compelling # Title (H1)
- Use ## for main sections
- Use ### for subsections
- Use bullet points and numbered lists
- Include a strong conclusion

Write like a human expert, not a chatbot.
PROMPT;
    }

    protected function buildPrompt(Client $client, array $request): string
    {
        $type = $request['type'] ?? 'blog';
        $title = $request['title'] ?? '';
        $topic = $request['topic'] ?? '';
        $keywords = $request['keywords'] ?? '';
        $notes = $request['notes'] ?? '';

        $wordTarget = match ($type) {
            'blog' => '1000-1500 words',
            'social' => '100-200 words',
            'email' => '300-500 words',
            default => '1000 words',
        };

        $prompt = "Write a {$type} for the following client:\n\n";
        $prompt .= "CLIENT INFO:\n";
        $prompt .= "- Company: {$client->company_name}\n";
        $prompt .= "- Industry: " . ($client->industry ?? 'General') . "\n";
        $prompt .= "- Brand Tone: " . ($client->brand_tone ?? 'Professional') . "\n";

        if ($client->company_description) {
            $prompt .= "- About: {$client->company_description}\n";
        }
        if ($client->brand_keywords) {
            $prompt .= "- Brand Keywords: {$client->brand_keywords}\n";
        }
        if ($client->brand_avoid_words) {
            $prompt .= "- Avoid Words: {$client->brand_avoid_words}\n";
        }
        if ($client->brand_colors && count($client->brand_colors) > 0) {
            $prompt .= "- Brand Colors: " . implode(', ', $client->brand_colors) . "\n";
        }
        if ($client->hasLogo()) {
            $prompt .= "- Brand has custom logo uploaded\n";
        }
        if ($client->hasStyleGuide()) {
            $prompt .= "- Follow uploaded style guide for tone and formatting\n";
        }

        $prompt .= "\nCONTENT REQUEST:\n";
        $prompt .= "- Type: {$type}\n";
        $prompt .= "- Working Title: {$title}\n";
        $prompt .= "- Topic/Angle: {$topic}\n";

        if ($keywords) {
            $prompt .= "- Target Keywords: {$keywords}\n";
        }
        if ($notes) {
            $prompt .= "- Additional Notes: {$notes}\n";
        }

        $prompt .= "\nREQUIREMENTS:\n";
        $prompt .= "- Target length: {$wordTarget}\n";
        $prompt .= "- Start with a # H1 title\n";
        $prompt .= "- Use ## for main sections\n";
        $prompt .= "- Write in {$client->brand_tone} tone\n";
        $prompt .= "- Include the target keywords naturally\n";

        return $prompt;
    }
}