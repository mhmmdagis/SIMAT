<?php

namespace App\Http\Controllers\Api\V1;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use App\Http\Controllers\Controller;

class StatistikController extends Controller
{
    protected function storagePath()
    {
        return storage_path('app/statistik_custom_data.json');
    }

    protected function readAll()
    {
        $path = $this->storagePath();
        if (!file_exists($path)) return [];
        $raw = file_get_contents($path);
        return json_decode($raw, true) ?? [];
    }

    protected function writeAll($data)
    {
        $path = $this->storagePath();
        file_put_contents($path, json_encode($data, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE));
    }

    public function get(Request $request)
    {
        $year = $request->query('year');
        $category = $request->query('category');

        $all = $this->readAll();
        
        if ($category) {
            $result = $all[$year][$category] ?? null;
        } else {
            $result = $all[$year] ?? null;
        }

        return response()->json(['data' => $result]);
    }

    public function store(Request $request)
    {
        $year = $request->input('year');
        $category = $request->input('category');
        $data = $request->input('data');

        if (!$year || !$category || $data === null) {
            return response()->json(['message' => 'Invalid parameters'], 422);
        }

        $all = $this->readAll();
        $all[$year] = $all[$year] ?? [];
        $all[$year][$category] = $data;
        $this->writeAll($all);

        return response()->json(['message' => 'Saved']);
    }

    public function destroy(Request $request)
    {
        $year = $request->input('year');
        $category = $request->input('category');

        if (!$year || !$category) {
            return response()->json(['message' => 'Invalid parameters'], 422);
        }

        $all = $this->readAll();
        if (isset($all[$year][$category])) {
            unset($all[$year][$category]);
            if (empty($all[$year])) unset($all[$year]);
            $this->writeAll($all);
        }

        return response()->json(['message' => 'Deleted']);
    }
}
