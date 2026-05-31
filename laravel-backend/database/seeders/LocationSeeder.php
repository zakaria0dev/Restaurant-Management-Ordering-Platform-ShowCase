<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Location;

class LocationSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        Location::create([
            'id' => 'austin-main',
            'name' => 'Flagship Austin Downtown',
            'address' => '301 W 6th St, Austin, TX 78701',
            'hours' => 'Mon-Sun: 10:00 AM - 11:00 PM',
            'distance' => '0.5 miles from center',
            'mapUrl' => 'https://maps.google.com/?q=301+W+6th+St+Austin+TX',
            'isOpen' => true
        ]);

        Location::create([
            'id' => 'austin-north',
            'name' => 'North Burnet Grill',
            'address' => '11500 Rock Rose Ave, Austin, TX 78758',
            'hours' => 'Mon-Sun: 11:00 AM - 10:00 PM',
            'distance' => '8.2 miles away',
            'mapUrl' => 'https://maps.google.com/?q=11500+Rock+Rose+Ave+Austin+TX',
            'isOpen' => true
        ]);

        Location::create([
            'id' => 'austin-south',
            'name' => 'South Lamar Sizzle',
            'address' => '1100 S Lamar Blvd, Austin, TX 78704',
            'hours' => 'Mon-Sun: 10:30 AM - midnight',
            'distance' => '2.1 miles away',
            'mapUrl' => 'https://maps.google.com/?q=1100+S+Lamar+Blvd+Austin+TX',
            'isOpen' => true
        ]);
    }
}
