<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Location;
use Illuminate\Http\Request;

class LocationController extends Controller
{
    public function index()
    {
        return response()->json(Location::all());
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required',
            'address' => 'required',
            'hours' => 'sometimes',
            'distance' => 'sometimes',
            'mapUrl' => 'sometimes',
            'isOpen' => 'boolean'
        ]);

        $location = Location::create(array_merge([
            'id' => (string)now()->getTimestamp(),
            'hours' => 'Open Daily: 10:30 AM – 11:00 PM',
            'distance' => '1.0 MI',
            'mapUrl' => 'https://maps.app.goo.gl/Uu8NBsVQxEtSWBpE7',
            'isOpen' => true
        ], $validated));

        return response()->json($location, 201);
    }

    public function update(Request $request, $id)
    {
        $location = Location::findOrFail($id);
        $location->update($request->all());
        return response()->json($location);
    }

    public function destroy($id)
    {
        $location = Location::findOrFail($id);
        $location->delete();
        return response()->json(['success' => true]);
    }
}
