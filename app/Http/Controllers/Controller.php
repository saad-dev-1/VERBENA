<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;

abstract class Controller
{
    /** A query or form value as plain text: anything else (an array, say) counts as empty. */
    protected function textInput(Request $request, string $key, string $default = ''): string
    {
        $value = $request->input($key);

        return is_string($value) && $value !== '' ? $value : $default;
    }
}
