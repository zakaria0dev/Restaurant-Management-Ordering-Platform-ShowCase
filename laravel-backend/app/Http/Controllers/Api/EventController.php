<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Product;
use App\Models\Category;
use App\Models\Order;
use App\Models\Coupon;
use App\Models\Location;
use Illuminate\Http\Request;

class EventController extends Controller
{
    public function stream()
    {
        // For development with 'artisan serve', we cannot use an infinite loop
        // because it blocks the single-process server.
        // We will send a single event and let the client auto-reconnect.
        return response()->stream(function () {
            // Send connection header
            echo "event: connected\n";
            echo "data: {\"type\":\"connected\",\"message\":\"Stream established\"}\n\n";
            
            if (ob_get_level() > 0) ob_flush();
            flush();

            // In production (Nginx/Apache), use a while(true) loop.
            // On dev server (artisan serve), we send one event and finish to free the thread.
            echo "event: heartbeat\n";
            echo "data: {\"time\":\"" . date('H:i:s') . "\"}\n\n";
            
            if (ob_get_level() > 0) ob_flush();
            flush();
        }, 200, [
            'Content-Type' => 'text/event-stream',
            'Cache-Control' => 'no-cache',
            'Connection' => 'keep-alive',
        ]);
    }
}
