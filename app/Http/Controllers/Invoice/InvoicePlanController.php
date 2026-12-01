<?php

namespace App\Http\Controllers\Invoice;

use App\Http\Controllers\Controller;
use App\Models\Invoice;
use App\Services\InstallmentService;
use Carbon\Carbon;
use DomainException;
use Illuminate\Http\Request;

class InvoicePlanController extends Controller
{
    public function store(Request $request, Invoice $invoice, InstallmentService $service)
    {
        $data = $request->validate([
            'monthly_amount' => ['required', 'numeric', 'min:0.01'],
            'first_due_date' => ['required', 'date', 'after_or_equal:today'],
        ]);

        try {
            $service->createPlan($invoice, (float) $data['monthly_amount'], Carbon::parse($data['first_due_date']));
        } catch (DomainException $e) {
            return back()->withErrors(['monthly_amount' => $e->getMessage()]);
        }

        return back()->with('success', 'Installment plan created.');
    }
}
