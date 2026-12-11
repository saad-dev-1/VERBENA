<?php

use App\Services\DemoStore;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

/**
 * Brings live data in line with the seeders: the sample blog posts drop
 * claims that read as measured results, and the demo gains its third case
 * study. Seeders do not run on deploy, so this carries the change.
 */
return new class extends Migration
{
    private const REPLACEMENTS = [
        'How AI-native studios deliver 10x faster without sacrificing quality' => 'How AI-native studios deliver faster without sacrificing quality',
        'The result: 10x output, 5x cheaper, better consistency.' => 'The result: more output for the same budget, with a voice that stays consistent from post to post.',
        'In 2025, we talked to 40 SaaS founders. Every single one said the same thing: content is too expensive.' => 'Ask SaaS founders about content and you hear the same thing: it is too expensive.',
        "## The Results\n\nAfter 6 months:\n- **Cost reduction:** 88%\n- **Output increase:** 3x\n- **Quality score:** Same or better (measured via editor review)\n- **Client approval rate:** 94%" => "## What the Numbers Say\n\nOn paper, the second stack costs roughly 85-90% less for the same number of posts. The savings are real only if quality holds, which is why every piece still goes through a human editor and the client's approval before it is published.",
        'Over 90% of web content gets zero organic traffic.' => 'According to an Ahrefs study, over 90% of web pages get no organic traffic from Google.',
    ];

    public function up(): void
    {
        foreach (DB::table('blog_posts')->get(['id', 'excerpt', 'body']) as $post) {
            $excerpt = strtr((string) $post->excerpt, self::REPLACEMENTS);
            $body = strtr(str_replace("\r\n", "\n", (string) $post->body), self::REPLACEMENTS);

            if ($excerpt !== (string) $post->excerpt || $body !== str_replace("\r\n", "\n", (string) $post->body)) {
                DB::table('blog_posts')->where('id', $post->id)->update(['excerpt' => $excerpt, 'body' => $body]);
            }
        }

        if (config('verbena.demo_enabled')) {
            app(DemoStore::class)->rebuild();
        }
    }

    public function down(): void
    {
        // Content fixes are not undone.
    }
};
