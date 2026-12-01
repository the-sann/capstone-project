<?php

namespace App\Http\Controllers\Loan;

use App\Http\Controllers\Controller;
use App\Models\Invoice;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class LoanController extends Controller
{
    public function index(Request $request): Response
    {
        $search = trim($request->string('search')->toString());
        $status = $request->input('status');

        $loans = Invoice::with('treatmentCase.patient')
            ->when($search, fn($q) => $q->where(fn($q) => $q
                ->where('invoice_id', 'like', "%{$search}%")
                ->orWhereHas('treatmentCase.patient', fn($p) => $p
                    ->where('name', 'like', "%{$search}%")
                    ->orWhere('patient_id', 'like', "%{$search}%"))))
            ->when($status === 'Paid', fn($q) => $q->where('balance_amount', '<=', 0))
            ->when($status === 'Active', fn($q) => $q->where('balance_amount', '>', 0)
                ->where(fn($q) => $q->whereNull('due_date')->orWhereDate('due_date', '>=', today())))
            ->when($status === 'Overdue', fn($q) => $q->where('balance_amount', '>', 0)
                ->whereDate('due_date', '<', today()))
            ->orderByRaw('balance_amount > 0 desc')
            ->latest('id')
            ->paginate(15)
            ->withQueryString()
            ->through(fn(Invoice $i) => [
                'pk' => $i->id,
                'id' => sprintf('LN-%04d', $i->id),
                'patient' => $i->treatmentCase?->patient?->name ?? '-',
                'patientId' => $i->treatmentCase?->patient?->patient_id ?? '-',
                'invoice' => $i->invoice_id,
                'dueDate' => $i->due_date?->format('M d, Y') ?? '-',
                'total' => (float) $i->total_amount,
                'paid' => (float) $i->paid_amount,
                'balance' => (float) $i->balance_amount,
                'status' => $this->status($i),
            ]);

        $open = fn() => Invoice::where('balance_amount', '>', 0);

        return Inertia::render('loans/index', [
            'loans' => $loans,
            'filters' => $request->only('search', 'status'),
            'summary' => [
                'outstanding' => (float) $open()->sum('balance_amount'),
                'repaid' => (float) $open()->sum('paid_amount'),
                'active' => $open()->where(fn($q) => $q->whereNull('due_date')->orWhereDate('due_date', '>=', today()))->count(),
                'overdue' => $open()->whereDate('due_date', '<', today())->count(),
            ],
        ]);
    }

    private function status(Invoice $i): string
    {
        if ((float) $i->balance_amount <= 0) {
            return 'Paid';
        }

        return $i->due_date && $i->due_date->lt(today()) ? 'Overdue' : 'Active';
    }
}
