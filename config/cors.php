<?php

return [

    // Verbena has no public API: pages and forms are served from one origin,
    // so no other site may read its responses.
    'paths' => [],
    'allowed_methods' => [],
    'allowed_origins' => [],
    'allowed_origins_patterns' => [],
    'allowed_headers' => [],
    'exposed_headers' => [],
    'max_age' => 0,
    'supports_credentials' => false,

];
