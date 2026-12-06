<?php

use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

/*
|--------------------------------------------------------------------------
| Portfolio Routes
|--------------------------------------------------------------------------
| Public pages rendered through Laravel + Inertia.
*/

Route::get('/', fn () => Inertia::render('Home'))
    ->name('home');

Route::get('/about', fn () => Inertia::render('About'))
    ->name('about');

/*
|--------------------------------------------------------------------------
| Projects
|--------------------------------------------------------------------------
| Daftar project dan detail project ditampilkan dalam satu halaman.
| Pemilihan project ditangani oleh InfiniteMenu di Projects.jsx.
*/

Route::get('/projects', fn () => Inertia::render('Projects'))
    ->name('projects.index');

Route::get('/components', fn () => Inertia::render('ComponentLab/ComponentLab'))
    ->name('components.index');

Route::get('/components/showcase', fn () => Inertia::render('ComponentLab/ComponentShowcase'))
    ->name('components.showcase');

Route::get('/contact', fn () => Inertia::render('Contact'))
    ->name('contact');

/*
|--------------------------------------------------------------------------
| Authentication Routes
|--------------------------------------------------------------------------
| Keep this if the Laravel starter still uses login/register pages.
*/

require __DIR__ . '/auth.php';
