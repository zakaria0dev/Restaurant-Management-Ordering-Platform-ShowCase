<?php
require __DIR__ . '/vendor/autoload.php';
$app = require_once __DIR__ . '/bootstrap/app.php';

use App\Models\User;
use Illuminate\Support\Facades\Hash;

$user = User::where('username', 'cashier')->first();
if (!$user) {
    echo "User not found\n";
    exit;
}

echo "User found: " . $user->username . "\n";
echo "Password hash: " . $user->password . "\n";

$pass = 'sizzle';
if (Hash::check($pass, $user->password)) {
    echo "Hash check PASSED for 'sizzle'\n";
} else {
    echo "Hash check FAILED for 'sizzle'\n";
}
