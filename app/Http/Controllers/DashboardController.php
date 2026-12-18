<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function index(Request $request): Response
    {
        if ($request->user()->role === 'admin') {
            return Inertia::render('Lowongan/AdminDashboard');
        }

        return Inertia::render('Lamaran/PelamarDashboard');
    }
}