<?php

namespace App\Services;

use App\Models\Client;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;
use RuntimeException;

/**
 * Writes content with Google Gemini.
 *
 * Each call tries the configured models once, in order, and moves on when
 * one is busy or missing. Waiting and retrying later is left to the queued
 * job (GenerateContentJob), so a request never sleeps here.
 */
class AIContentService
{
    protected string $baseUrl = 'https://generativelanguage.googleapis.com/v1beta';

    /** Text style guides longer than this are cut, to keep prompts small. */
    protected const STYLE_GUIDE_TEXT_LIMIT = 20000;

    public function generate(Client $client, array $request): array
    {
        $key = (string) config('services.gemini.key');
        if ($key === '') {
            throw new RuntimeException('GEMINI_API_KEY is not set.');
        }

        $payload = [
            'system_instruction' => ['parts' => [['text' => $this->systemPrompt()]]],
            'contents' => [['parts' => $this->parts($client, $request)]],
            'generationConfig' => ['temperature' => 0.7, 'maxOutputTokens' => 8000],
        ];

        $failures = [];

        foreach ($this->models() as $model) {
            try {
                $response = Http::withHeaders(['x-goog-api-key' => $key])
                    ->timeout((int) config('services.gemini.timeout', 60))
                    ->post("{$this->baseUrl}/models/{$model}:generateContent", $payload);
            } catch (\Throwable $e) {
                $failures[] = "{$model}: ".class_basename($e);
                Log::warning('Gemini request failed', ['model' => $model, 'error' => $e->getMessage()]);

                continue;
            }

            if (! $response->successful()) {
                $failures[] = "{$model}: HTTP {$response->status()}";
                Log::warning('Gemini returned an error', [
                    'model' => $model,
                    'status' => $response->status(),
                    'body' => substr($response->body(), 0, 500),
                ]);

                continue;
            }

            $text = (string) data_get($response->json(), 'candidates.0.content.parts.0.text', '');
            if (trim($text) === '') {
                $failures[] = "{$model}: empty reply";

                continue;
            }

            return $this->result($text, $request['title'] ?? '', $model, (int) data_get($response->json(), 'usageMetadata.totalTokenCount', 0));
        }

        // Logged for us; the job shows the client a plain message instead.
        throw new RuntimeException('No Gemini model could write this piece ('.implode('; ', $failures).').');
    }

    /** @return list<string> */
    protected function models(): array
    {
        $models = config('services.gemini.models') ?: [config('services.gemini.model', 'gemini-3.8-flash')];

        return array_values(array_unique(array_filter(array_map('trim', (array) $models))));
    }

    protected function result(string $content, string $fallbackTitle, string $model, int $tokens): array
    {
        $title = $fallbackTitle;
        $body = $content;

        if (preg_match('/^#\s+(.+)$/m', $content, $m)) {
            $title = trim($m[1]);
            $body = preg_replace('/^#\s+.+\n+/m', '', $content, 1);
        }

        return [
            'title' => $title,
            'body' => trim($body),
            'word_count' => str_word_count(strip_tags($body)),
            'ai_model' => $model,
            'tokens_used' => $tokens,
        ];
    }

    /**
     * The request text, plus the client's style guide when there is one:
     * a PDF goes to the model as a document, a text file as text.
     */
    protected function parts(Client $client, array $request): array
    {
        $guide = $this->styleGuide($client);
        $parts = [['text' => $this->buildPrompt($client, $request, $guide !== null)]];

        if ($guide) {
            $parts[] = $guide;
        }

        return $parts;
    }

    protected function styleGuide(Client $client): ?array
    {
        $path = $client->style_guide_path;
        if (! $path) {
            return null;
        }

        foreach (['local', 'public'] as $disk) {
            if (! Storage::disk($disk)->exists($path)) {
                continue;
            }

            $contents = Storage::disk($disk)->get($path);
            $extension = strtolower(pathinfo($path, PATHINFO_EXTENSION));

            if ($extension === 'pdf') {
                return ['inline_data' => ['mime_type' => 'application/pdf', 'data' => base64_encode($contents)]];
            }

            if (in_array($extension, ['txt', 'md'], true)) {
                return ['text' => "BRAND STYLE GUIDE (follow it):\n".mb_substr($contents, 0, self::STYLE_GUIDE_TEXT_LIMIT)];
            }

            // Older .doc/.docx uploads cannot be read by the model.
            return null;
        }

        return null;
    }

    protected function systemPrompt(): string
    {
        return <<<'PROMPT'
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
- Use plain Markdown only, never HTML
- Include a strong conclusion

Write like a human expert, not a chatbot.
PROMPT;
    }

    protected function buildPrompt(Client $client, array $request, bool $hasStyleGuide = false): string
    {
        $type = $request['type'] ?? 'blog';
        $tone = $client->brand_tone ?: 'Professional';

        $wordTarget = match ($type) {
            'blog' => '1000-1500 words',
            'social' => '100-200 words',
            'email' => '300-500 words',
            default => '1000 words',
        };

        $lines = [
            "Write a {$type} for the following client:",
            '',
            'CLIENT INFO:',
            "- Company: {$client->company_name}",
            '- Industry: '.($client->industry ?: 'General'),
            "- Brand Tone: {$tone}",
        ];

        if ($client->company_description) {
            $lines[] = "- About: {$client->company_description}";
        }
        if ($client->brand_keywords) {
            $lines[] = "- Brand Keywords: {$client->brand_keywords}";
        }
        if ($client->brand_avoid_words) {
            $lines[] = "- Avoid Words: {$client->brand_avoid_words}";
        }
        if ($hasStyleGuide) {
            $lines[] = "- The client's brand style guide is attached. Follow its voice and formatting rules.";
        }

        $lines[] = '';
        $lines[] = 'CONTENT REQUEST:';
        $lines[] = "- Type: {$type}";
        $lines[] = '- Working Title: '.($request['title'] ?? '');
        $lines[] = '- Topic/Angle: '.($request['topic'] ?? '');

        if (! empty($request['keywords'])) {
            $lines[] = "- Target Keywords: {$request['keywords']}";
        }
        if (! empty($request['notes'])) {
            $lines[] = "- Additional Notes: {$request['notes']}";
        }

        $lines[] = '';
        $lines[] = 'REQUIREMENTS:';
        $lines[] = "- Target length: {$wordTarget}";
        $lines[] = '- Start with a # H1 title';
        $lines[] = '- Use ## for main sections';
        $lines[] = "- Write in a {$tone} tone";
        $lines[] = '- Include the target keywords naturally';

        return implode("\n", $lines)."\n";
    }
}
