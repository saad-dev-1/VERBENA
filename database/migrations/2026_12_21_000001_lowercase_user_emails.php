<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

/** Sign-in now compares lowercase emails; older profile edits could store capitals. */
return new class extends Migration
{
    public function up(): void
    {
        foreach (DB::table('users')->whereRaw('email <> LOWER(email)')->get(['id', 'email']) as $user) {
            $email = strtolower($user->email);

            if (! DB::table('users')->where('email', $email)->exists()) {
                DB::table('users')->where('id', $user->id)->update(['email' => $email]);
            }
        }
    }

    public function down(): void
    {
        // The original capitals are not kept.
    }
};
