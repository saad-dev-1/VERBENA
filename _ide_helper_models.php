<?php

// @formatter:off
// phpcs:ignoreFile
/**
 * A helper file for your Eloquent Models
 * Copy the phpDocs from this file to the correct Model,
 * And remove them from this file, to prevent double declarations.
 *
 * @author Barry vd. Heuvel <barryvdh@gmail.com>
 */


namespace App\Models{
/**
 * @property int $id
 * @property int $user_id
 * @property string $company_name
 * @property string|null $website
 * @property string|null $industry
 * @property string $brand_tone
 * @property string|null $brand_keywords
 * @property string|null $brand_avoid_words
 * @property string|null $company_description
 * @property string $status
 * @property \Carbon\Carbon $created_at
 * @property \Carbon\Carbon $updated_at
 * @property-read User $user
 * @property-read \Illuminate\Database\Eloquent\Collection|ContentPiece[] $contentPieces
 * @property-read \Illuminate\Database\Eloquent\Collection|ContentRequest[] $contentRequests
 * @property-read \Illuminate\Database\Eloquent\Collection|Subscription[] $subscription
 * @property-read int|null $content_pieces_count
 * @property-read int|null $content_requests_count
 * @property-read int|null $subscription_count
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Client newModelQuery()
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Client newQuery()
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Client query()
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Client whereBrandAvoidWords($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Client whereBrandKeywords($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Client whereBrandTone($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Client whereCompanyDescription($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Client whereCompanyName($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Client whereCreatedAt($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Client whereId($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Client whereIndustry($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Client whereStatus($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Client whereUpdatedAt($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Client whereUserId($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Client whereWebsite($value)
 */
	class Client extends \Eloquent {}
}

namespace App\Models{
/**
 * @property int $id
 * @property int $client_id
 * @property string $type
 * @property string $title
 * @property string|null $excerpt
 * @property string|null $body
 * @property int $word_count
 * @property string $status
 * @property string|null $ai_model
 * @property string|null $ai_prompt
 * @property \Carbon\Carbon|null $published_at
 * @property \Carbon\Carbon $created_at
 * @property \Carbon\Carbon $updated_at
 * @property-read Client $client
 * @method static \Illuminate\Database\Eloquent\Builder<static>|ContentPiece newModelQuery()
 * @method static \Illuminate\Database\Eloquent\Builder<static>|ContentPiece newQuery()
 * @method static \Illuminate\Database\Eloquent\Builder<static>|ContentPiece query()
 * @method static \Illuminate\Database\Eloquent\Builder<static>|ContentPiece whereAiModel($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|ContentPiece whereAiPrompt($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|ContentPiece whereBody($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|ContentPiece whereClientId($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|ContentPiece whereCreatedAt($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|ContentPiece whereExcerpt($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|ContentPiece whereId($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|ContentPiece wherePublishedAt($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|ContentPiece whereStatus($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|ContentPiece whereTitle($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|ContentPiece whereType($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|ContentPiece whereUpdatedAt($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|ContentPiece whereWordCount($value)
 */
	class ContentPiece extends \Eloquent {}
}

namespace App\Models{
/**
 * @property int $id
 * @property int $client_id
 * @property string $type
 * @property string $title
 * @property string $topic
 * @property string|null $keywords
 * @property string|null $notes
 * @property string $priority
 * @property string $status
 * @property \Carbon\Carbon $created_at
 * @property \Carbon\Carbon $updated_at
 * @property-read Client $client
 * @method static \Illuminate\Database\Eloquent\Builder<static>|ContentRequest newModelQuery()
 * @method static \Illuminate\Database\Eloquent\Builder<static>|ContentRequest newQuery()
 * @method static \Illuminate\Database\Eloquent\Builder<static>|ContentRequest query()
 * @method static \Illuminate\Database\Eloquent\Builder<static>|ContentRequest whereClientId($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|ContentRequest whereCreatedAt($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|ContentRequest whereId($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|ContentRequest whereKeywords($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|ContentRequest whereNotes($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|ContentRequest wherePriority($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|ContentRequest whereStatus($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|ContentRequest whereTitle($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|ContentRequest whereTopic($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|ContentRequest whereType($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|ContentRequest whereUpdatedAt($value)
 */
	class ContentRequest extends \Eloquent {}
}

namespace App\Models{
/**
 * @property int $id
 * @property int $client_id
 * @property string $plan
 * @property int $price
 * @property string $status
 * @property \Carbon\Carbon $starts_at
 * @property \Carbon\Carbon|null $renews_at
 * @property \Carbon\Carbon|null $cancelled_at
 * @property \Carbon\Carbon $created_at
 * @property \Carbon\Carbon $updated_at
 * @property-read Client $client
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Subscription newModelQuery()
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Subscription newQuery()
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Subscription query()
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Subscription whereCancelledAt($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Subscription whereClientId($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Subscription whereCreatedAt($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Subscription whereId($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Subscription wherePlan($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Subscription wherePrice($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Subscription whereRenewsAt($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Subscription whereStartsAt($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Subscription whereStatus($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Subscription whereUpdatedAt($value)
 */
	class Subscription extends \Eloquent {}
}

namespace App\Models{
/**
 * @property int $id
 * @property string $name
 * @property string $email
 * @property \Illuminate\Support\Carbon|null $email_verified_at
 * @property string $password
 * @property string|null $remember_token
 * @property \Illuminate\Support\Carbon|null $created_at
 * @property \Illuminate\Support\Carbon|null $updated_at
 * @property-read \Illuminate\Notifications\DatabaseNotificationCollection<int, \Illuminate\Notifications\DatabaseNotification> $notifications
 * @property-read int|null $notifications_count
 * @method static \Database\Factories\UserFactory factory($count = null, $state = [])
 * @method static \Illuminate\Database\Eloquent\Builder<static>|User newModelQuery()
 * @method static \Illuminate\Database\Eloquent\Builder<static>|User newQuery()
 * @method static \Illuminate\Database\Eloquent\Builder<static>|User query()
 * @method static \Illuminate\Database\Eloquent\Builder<static>|User whereCreatedAt($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|User whereEmail($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|User whereEmailVerifiedAt($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|User whereId($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|User whereName($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|User wherePassword($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|User whereRememberToken($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|User whereUpdatedAt($value)
 */
	class User extends \Eloquent {}
}

