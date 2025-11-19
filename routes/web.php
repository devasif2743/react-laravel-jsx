<?php

use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use Laravel\Fortify\Features;

Route::get('/', function () {
    return Inertia::render('welcome', [
        'canRegister' => Features::enabled(Features::registration()),
    ]);
})->name('home');

Route::middleware(['auth', 'verified'])->group(function () {
    Route::get('dashboard', function () {
        return Inertia::render('dashboard');
    })->name('dashboard');

      Route::get('products', function () {
        return Inertia::render('products');
    })->name('products');

     Route::get('attributes', function () {
        return Inertia::render('Attributes');
    })->name('attributes');

 Route::get('attributes-setting/{id}', function ($id) {
    // TEMP DEMO DATA — replace with DB query later
    $attribute = [
        'id' => $id,
        'name' => 'Size',
        'values' => ['36', '38', '40', '42', '44', '45']
    ];

    return Inertia::render('AttributeDetail', [
        'attribute' => $attribute,
    ]);
})->name('attributessetting');
});

require __DIR__.'/settings.php';
